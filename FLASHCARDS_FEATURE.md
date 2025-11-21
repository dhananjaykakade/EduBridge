# Flashcards Feature - Complete CRUD Implementation

## Overview
AI-powered flashcard system that generates questions and answers from RAG (Retrieval-Augmented Generation) chunks stored in the Qdrant vector database.

## Architecture

### 1. **Data Flow**
```
User Request → Next.js API → Python RAG Service (port 8000) → Qdrant Vector DB
                ↓
          Supabase PostgreSQL (Persistence)
                ↓
          Real-time Updates via Supabase Channels
```

### 2. **Components**

#### Frontend (`/app/flashcards/page.tsx`)
- **Generate Section**: Creates flashcards from uploaded documents
  - Subject filter (optional)
  - Count selector (5, 10, 15, 20 cards)
  - Style selector (Question & Answer / Did You Know)
- **Library View**: Grouped by subject with preview
- **CRUD Operations**: Edit, Delete, Study
- **Achievement Stats**: Total cards, subjects, weekly activity

#### API Routes

**`/api/flashcards` (GET, PUT, DELETE)**
- `GET`: Fetch user's flashcards (optional subject filter)
- `PUT`: Update flashcard (question, answer, subject, difficulty)
- `DELETE`: Remove flashcard by ID
- **Auth**: JWT token verification
- **Security**: Ownership validation before edit/delete

**`/api/flashcards/generate` (POST)**
- Calls Python RAG service at `http://localhost:8000/generate-flashcards`
- Persists generated cards to Supabase
- Returns generated flashcards with metadata

#### Hook (`/hooks/useFlashcards.ts`)
- `fetchCards()`: Load flashcards from database
- `updateCard(id, updates)`: Edit flashcard
- `deleteCard(id)`: Remove flashcard
- Real-time subscription for INSERT/UPDATE/DELETE events

### 3. **Database Schema**
```sql
CREATE TABLE flashcards (
  id UUID PRIMARY KEY,
  note_id UUID NULL,
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  difficulty SMALLINT,
  created_by UUID NOT NULL,
  created_at TIMESTAMP,
  updated_at TIMESTAMP,
  subject TEXT,
  style TEXT,
  source TEXT,
  chunk_index INTEGER
);
```

### 4. **Python RAG Service Integration**

**Endpoint**: `POST http://localhost:8000/generate-flashcards`

**Request Body**:
```json
{
  "subject": "Mathematics",
  "count": 10,
  "style": "question_answer"
}
```

**Response**:
```json
{
  "flashcards": [
    {
      "id": "uuid",
      "question": "What is...",
      "answer": "...",
      "source": "document.pdf",
      "chunk_index": 42,
      "style": "question_answer"
    }
  ],
  "total_generated": 10,
  "subject": "Mathematics"
}
```

## Features Implemented

### ✅ Generation
- [x] Generate from RAG chunks (Qdrant)
- [x] Subject-based filtering
- [x] Count selection (5-20)
- [x] Style selection (Q&A / Did You Know)
- [x] Auto-save to database

### ✅ CRUD Operations
- [x] **Create**: Via generation API
- [x] **Read**: Fetch all cards, filter by subject
- [x] **Update**: Edit question, answer, subject, difficulty
- [x] **Delete**: Remove individual cards

### ✅ UI/UX
- [x] Grouped by subject display
- [x] Card preview (first 3 per subject)
- [x] Edit dialog with form validation
- [x] Delete confirmation alert
- [x] Study mode (FlashcardViewer)
- [x] Achievement statistics
- [x] Empty state with CTA
- [x] Loading states

### ✅ Real-time Features
- [x] Supabase channel subscriptions
- [x] Instant UI updates on CRUD operations
- [x] Optimistic updates

## Usage

### Generate Flashcards
1. Navigate to `/flashcards`
2. (Optional) Enter subject filter
3. Select card count and style
4. Click "Generate Flashcards"
5. Cards are automatically saved and displayed

### Edit Flashcard
1. Click pencil icon on any card
2. Modify question/answer/subject/difficulty
3. Click "Save Changes"

### Delete Flashcard
1. Click trash icon on any card
2. Confirm deletion in alert dialog

### Study Flashcards
1. Click "Study All" on any subject group
2. OR click "Start Review" to study all cards
3. Flip cards to reveal answers

## Error Handling
- JWT token validation
- Ownership verification
- RAG service connection check (port 8000)
- User-friendly error messages
- Graceful degradation if RAG unavailable

## Security
- Row-level security via `created_by` field
- JWT authentication on all endpoints
- Ownership check before edit/delete
- Supabase Admin client for server-side operations

## Dependencies
- **Python RAG Service**: Must be running on port 8000
- **Qdrant Vector DB**: Port 9333 (document chunks)
- **Supabase**: PostgreSQL + real-time subscriptions
- **shadcn/ui**: Dialog, AlertDialog, Select, Textarea

## Future Enhancements
- [ ] Spaced repetition algorithm
- [ ] Difficulty-based review scheduling
- [ ] Progress tracking per card
- [ ] Export/import flashcard sets
- [ ] Collaborative flashcard sharing
- [ ] Confidence scoring from RAG
- [ ] Multi-language support
