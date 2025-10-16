// lib/websocket-server.ts
import { Server } from 'socket.io';
import { NextApiRequest } from 'next';
import { NextApiResponseWithSocket } from '@/types/socket';
import { supabaseAdmin } from '@/lib/supabase';

export const config = {
  api: {
    bodyParser: false,
  },
};

// Store active connections
const activeConnections = new Map<string, { userId: string; userRole: string; subjects: string[] }>();

export default function SocketHandler(req: NextApiRequest, res: NextApiResponseWithSocket) {
  if (!res.socket.server.io) {
    console.log('Setting up WebSocket server...');
    const io = new Server(res.socket.server);
    res.socket.server.io = io;

    io.on('connection', (socket) => {
      console.log('Client connected:', socket.id);

      // Handle authentication
      socket.on('authenticate', async (data: { userId: string; userRole: string; subjects: string[] }) => {
        const { userId, userRole, subjects } = data;
        activeConnections.set(socket.id, { userId, userRole, subjects });
        console.log(`User ${userId} authenticated with role ${userRole}`);
      });

      // Handle new messages
      socket.on('send_message', async (data: {
        content: string;
        receiverId?: string;
        subject: string;
        isFromAI: boolean;
      }) => {
        const userData = activeConnections.get(socket.id);
        if (!userData) {
          socket.emit('error', { message: 'Not authenticated' });
          return;
        }

        const { userId, userRole } = userData;
        const { content, receiverId, subject, isFromAI } = data;

        try {
          // If this is a student asking a question, first get AI response from RAG
          let aiResponse = null;
          if (userRole === 'student' && !receiverId && !isFromAI) {
            // Call RAG API
            aiResponse = await getAIResponse(content, subject);
            
            // Send AI response immediately
            socket.emit('new_message', {
              id: Date.now().toString(),
              sender_id: 'ai',
              content: aiResponse,
              subject,
              is_from_ai: true,
              created_at: new Date().toISOString(),
            });

            // Also save AI response to database
            await saveMessage({
              sender_id: 'ai',
              receiver_id: userId,
              content: aiResponse,
              subject,
              is_from_ai: true,
            });
          }

          // If message is directed to a specific teacher or is from teacher
          if (receiverId) {
            // Save message to database
            const message = await saveMessage({
              sender_id: userId,
              receiver_id: receiverId,
              content,
              subject,
              is_from_ai: false,
            });

            // Find the recipient's connection and send message
            for (const [connId, connData] of activeConnections.entries()) {
              if (connData.userId === receiverId) {
                io.to(connId).emit('new_message', message);
                break;
              }
            }

            socket.emit('message_sent', message);
          }
        } catch (error) {
          console.error('Error sending message:', error);
          socket.emit('error', { message: 'Failed to send message' });
        }
      });

      // Handle message updates (teacher corrections)
      socket.on('update_message', async (data: {
        messageId: string;
        correctedContent: string;
      }) => {
        const userData = activeConnections.get(socket.id);
        if (!userData || userData.userRole !== 'teacher') {
          socket.emit('error', { message: 'Unauthorized' });
          return;
        }

        try {
          const updatedMessage = await updateMessage(data.messageId, data.correctedContent);
          
          // Notify both student and teacher about the correction
          io.emit('message_updated', updatedMessage);
        } catch (error) {
          console.error('Error updating message:', error);
          socket.emit('error', { message: 'Failed to update message' });
        }
      });

      // Handle disconnection
      socket.on('disconnect', () => {
        activeConnections.delete(socket.id);
        console.log('Client disconnected:', socket.id);
      });
    });
  }
  res.end();
}

async function getAIResponse(query: string, subject: string): Promise<string> {
  try {
    const response = await fetch('http://localhost:8000/query', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        query,
        model_name: 'llama-3.3-70b-versatile',
        top_k: 5,
      }),
    });

    if (!response.ok) {
      throw new Error('RAG API request failed');
    }

    const data = await response.json();
    return data.answer;
  } catch (error) {
    console.error('Error getting AI response:', error);
    return "I'm sorry, I'm having trouble accessing the knowledge base right now. Please try again later.";
  }
}

async function saveMessage(messageData: {
  sender_id: string;
  receiver_id: string;
  content: string;
  subject: string;
  is_from_ai: boolean;
}) {
  const { data, error } = await supabaseAdmin
    .from('messages')
    .insert([{
      ...messageData,
      message_type: 'text',
      is_read: false,
      is_escalated: false,
    }])
    .select('*')
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data;
}

async function updateMessage(messageId: string, correctedContent: string) {
  const { data, error } = await supabaseAdmin
    .from('messages')
    .update({ 
      content: correctedContent,
      is_escalated: true 
    })
    .eq('id', messageId)
    .select('*')
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data;
}