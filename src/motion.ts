import { createContext, useContext } from 'react'
export const MotionSettings = createContext(false)
export const useQuiet = () => useContext(MotionSettings)
