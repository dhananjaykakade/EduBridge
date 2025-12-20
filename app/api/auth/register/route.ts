// app/api/auth/register/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import bcrypt from 'bcryptjs';
import { z } from 'zod';

// Initialize Supabase client with better error handling
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('Missing Supabase environment variables');
}

const supabase = createClient(
  supabaseUrl!,
  supabaseServiceKey!, // Use service role key for admin operations
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  }
);

// Validation schema
const registerSchema = z.object({
  role: z.enum(['student', 'teacher']),
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  subjects: z.string().min(1, 'At least one subject is required'),
  anonymousName: z.string().optional()
});

export async function POST(request: NextRequest) {
  try {
    // Check environment variables first
    if (!supabaseUrl || !supabaseServiceKey) {
      console.error('Missing Supabase environment variables');
      return NextResponse.json(
        { error: 'Server configuration error. Please contact support.' },
        { status: 500 }
      );
    }

    const body = await request.json();
    
    // Validate request data
    const validatedData = registerSchema.parse(body);
    const { role, name, email, password, subjects, anonymousName } = validatedData;


    const subjectsArray = subjects
      .split(',')
      .map(subject => subject.trim())
      .filter(subject => subject.length > 0);


    // Check if user already exists
    const { data: existingUser, error: checkError } = await supabase
      .from('users')
      .select('email')
      .eq('email', email)
      .single();

    // Handle check error (ignore "not found" errors as they're expected)
    if (checkError && checkError.code !== 'PGRST116') {
      console.error('Database check error:', {
        message: checkError.message,
        details: checkError.details,
        hint: checkError.hint,
        code: checkError.code
      });
      return NextResponse.json(
        { error: 'Database connection error. Please try again.' },
        { status: 500 }
      );
    }

    if (existingUser) {
      return NextResponse.json(
        { error: 'User with this email already exists' },
        { status: 400 }
      );
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 12);

    // Prepare user data
    const userData = {
      email: email.toLowerCase().trim(),
      password_hash: passwordHash,
      full_name: name.trim(),
      role,
      subjects: subjectsArray, // Changed to array
      anonymous_name: role === 'student' ? anonymousName : null
    };

    // Insert user into database
    const { data: newUser, error: insertError } = await supabase
      .from('users')
      .insert(userData)
      .select('id, email, full_name, role, anonymous_name, subjects, created_at')
      .single();

    if (insertError) {
      console.error('Database insert error:', {
        message: insertError.message,
        details: insertError.details,
        hint: insertError.hint,
        code: insertError.code
      });
      
      // Provide more specific error messages
      let errorMessage = 'Failed to create user account';
      if (insertError.code === '23505') {
        errorMessage = 'User with this email already exists';
      } else if (insertError.message?.includes('fetch failed')) {
        errorMessage = 'Database connection error. Please check your internet connection and try again.';
      }
      
      return NextResponse.json(
        { error: errorMessage },
        { status: 500 }
      );
    }

    // Create user profile (optional)
    const { error: profileError } = await supabase
      .from('user_profiles')
      .insert({
        id: newUser.id,
        preferences: {
          email_notifications: true,
          theme: 'light'
        }
      });

    if (profileError) {
      console.error('Profile creation error:', profileError);
      // Don't fail the registration if profile creation fails
    }

    // Return success response (exclude sensitive data)
    return NextResponse.json({
      success: true,
      message: 'Account created successfully',
      user: {
        id: newUser.id,
        email: newUser.email,
        fullName: newUser.full_name,
        role: newUser.role,
        anonymousName: newUser.anonymous_name,
        subjects: newUser.subjects,
        createdAt: newUser.created_at
      }
    }, { status: 201 });

  } catch (error) {
    console.error('Registration error:', error);

    // Handle validation errors
    if (error instanceof z.ZodError) {
      return NextResponse.json({
        error: 'Validation failed',
        details: error.errors
      }, { status: 400 });
    }

    // Handle other errors
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// Optional: Handle GET request for testing
export async function GET() {
  return NextResponse.json({
    message: 'Registration endpoint is working',
    endpoints: {
      POST: '/api/auth/register'
    }
  });
}