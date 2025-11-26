// src/hooks/useFinanzas.js
import { useContext } from 'react'
import { FinanzasContext } from '../context/FinanzasContext.jsx'

export const useFinanzas = () => {
  return useContext(FinanzasContext)
}
