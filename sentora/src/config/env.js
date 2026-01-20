/* Centralized environment loading and validation for single-user setup */

const crypto = require('crypto');
const path = require('path');
const fs = require('fs');

require('dotenv').config();

function boolFromEnv(val, def = false) {
  if (val == null) return def;
  const s = String(val).toLowerCase().trim();
  if (['1', 'true', 'yes', 'y', 'on'].includes(s)) return true;
  if (['0', 'false', 'no', 'n', 'off'].includes(s)) return false;
  return def;
}

function parseCors(csv) {
  if (!csv) return ["'self'"]; 
  return String(csv)
    .split(',')
    .map(s => s.trim())
    .filter(Boolean);
}

function parseRequestLimit(val) {
  return val && typeof val === 'string' ? val : '10mb';
}

function parseIntEnv(val, def) {
  const n = parseInt(val, 10);
  return Number.isFinite(n) ? n : def;
}

function normalizeProvider(v) {
  const s = (v || '').toLowerCase().trim();
  if (!s) return '';
  if (s === 'openai' || s === 'gemini') return s;
  throw new Error("AI_PROVIDER must be one of: '', 'openai', 'gemini'");
}

function decodeKeyTo32Bytes(raw) {
  if (!raw) throw new Error('SERVER_ENC_KEY is required (32 bytes, hex or base64)');
  const keyStr = String(raw).trim();
  let buf = null;
  
  if (/^[0-9a-fA-F]+$/.test(keyStr) && keyStr.length % 2 === 0) {
    buf = Buffer.from(keyStr, 'hex');
  } else {

    try { buf = Buffer.from(keyStr, 'base64'); } catch {}
  }
  if (!buf || buf.length !== 32) {
    throw new Error('SERVER_ENC_KEY must decode to exactly 32 bytes (use 64-char hex or 44-char base64)');
  }
  return buf;
}

function validate() {
  const NODE_ENV = process.env.NODE_ENV || 'development';
  const PORT = parseIntEnv(process.env.PORT, 3000);
  const AI_PROVIDER = normalizeProvider(process.env.AI_PROVIDER);

  const OPENAI_API_KEY = process.env.OPENAI_API_KEY || '';
  const OPENAI_CHAT_MODEL = process.env.OPENAI_CHAT_MODEL || 'gpt-4o-mini';
  const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';
  const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-1.5-flash';
  const VOSK_MODEL_PATH = process.env.VOSK_MODEL_PATH || '';

  if (AI_PROVIDER === 'openai' && !OPENAI_API_KEY) {
    throw new Error('AI_PROVIDER=openai but OPENAI_API_KEY is missing');
  }
  if (AI_PROVIDER === 'gemini' && !GEMINI_API_KEY) {
    throw new Error('AI_PROVIDER=gemini but GEMINI_API_KEY is missing');
  }
  if (!AI_PROVIDER && !OPENAI_API_KEY && !GEMINI_API_KEY && !VOSK_MODEL_PATH) {
    console.warn('[config] No AI keys and no VOSK_MODEL_PATH set. Transcription/chat may be limited.');
  }

  const REQUEST_BODY_LIMIT = parseRequestLimit(process.env.REQUEST_BODY_LIMIT);
  const CORS_ORIGINS = parseCors(process.env.CORS_ORIGINS);
  const TRUST_PROXY = boolFromEnv(process.env.TRUST_PROXY, false);
  const LOG_LEVEL = process.env.LOG_LEVEL || 'info';
  const LOG_REDACT = boolFromEnv(process.env.LOG_REDACT, true);

  const SERVER_ENC_KEY = decodeKeyTo32Bytes(process.env.SERVER_ENC_KEY);

  if (VOSK_MODEL_PATH) {
    if (!fs.existsSync(VOSK_MODEL_PATH)) {
      console.warn(`[config] VOSK_MODEL_PATH does not exist: ${VOSK_MODEL_PATH}`);
    }
  }

  return {
    NODE_ENV,
    PORT,
    AI_PROVIDER,
    OPENAI_API_KEY,
    OPENAI_CHAT_MODEL,
    GEMINI_API_KEY,
    GEMINI_MODEL,
    VOSK_MODEL_PATH,
    REQUEST_BODY_LIMIT,
    CORS_ORIGINS,
    TRUST_PROXY,
    LOG_LEVEL,
    LOG_REDACT,
    encryptionKey: SERVER_ENC_KEY,
  };
}

const config = validate();
module.exports = config;
