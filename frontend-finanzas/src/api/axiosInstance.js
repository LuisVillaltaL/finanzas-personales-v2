// src/api/axiosInstance.js
import axios from "axios"
import { config } from "../config/env.js"

// Configura la URL base de tu backend
// En desarrollo usa localhost, en producción usa Firebase Functions
const API_URL = import.meta.env.PROD 
  ? `https://us-central1-${config.FIREBASE_CONFIG.projectId}.cloudfunctions.net/api`
  : "http://localhost:4000";

const API = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
})

export default API