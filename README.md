# Krishi AI — Multimodal AI-Based Crop Disease Detection & Advisory System

A full-stack Next.js + TypeScript GenAI application combining **Gemini Vision**, **Open-Meteo Weather Intelligence**, **Supabase pgvector RAG**, **Zod-guardrailed advisory synthesis**, **Hindi/English Web Speech voice support**, and a **grounded follow-up farmer chatbot**.

## Features
- **Multimodal Vision Analysis**: Evaluates crop leaf images cautiously without claiming laboratory confirmation.
- **Weather Context & Viva Simulator**: Integrates real-time Open-Meteo weather data and includes a clearly labeled simulated weather control panel for academic demonstrations.
- **RAG Knowledge Base**: Ingests ICAR/KVK/Agricultural PDFs or markdown guides into Supabase `pgvector` for grounded, citation-backed management steps.
- **Strict Guardrails**: Prevents hallucinated pesticide dosages or unregistered chemical advice; abstains and directs farmers to local KVK officers when official guidance is missing.
- **Bilingual Interface & Voice**: Supports English and Hindi text & Web Speech API voice input/output.
- **Grounded Follow-up Chat**: Streams context-aware answers backed by fresh RAG retrieval per query.

## Setup Instructions
1. **Install dependencies**:
   ```bash
   npm install
   ```
2. **Configure environment variables**:
   Copy `.env.example` to `.env.local` and fill in your Google AI Studio API key and Supabase credentials.
3. **Initialize Supabase Database**:
   Run the SQL script in `supabase/schema.sql` inside your Supabase SQL Editor to enable `pgvector`, create tables, RPC similarity functions, and Row Level Security (RLS) policies.
4. **Ingest Agricultural Knowledge Base**:
   Place official PDF or `.txt`/`.md` guides inside `knowledge-base/tomato`, `knowledge-base/potato`, or `knowledge-base/wheat` (sample ICAR-style guides are pre-included) and run:
   ```bash
   npm run ingest
   ```
5. **Run Development Server**:
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000`.
