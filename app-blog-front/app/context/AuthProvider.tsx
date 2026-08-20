'use client'
import React, { createContext, useContext, useState, useEffect } from 'react';
import { AuthContextType } from '../types/auth';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    //Estados
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [loading, setLoading] = useState(true);
    const [username, setUsername] = useState('');
    const [userId, setUserId] = useState<number | null>(null);

    //Verificacion de autenticación al cargar el componente
    useEffect(() =>{
        const checkAuthStatus = async () => {
            try{
                const response = await fetch('http://localhost:5000/check-auth', {credentials: 'include'})
                const data = await response.json()

                if (data.authenticated){
                    setIsAuthenticated(data.authenticated)
                    setUsername(data.username)
                    setUserId(data.userId)

                }else{
                    setIsAuthenticated(false)
                    setUsername('')
                    setUserId(null)
                }               

            } catch (error) {
                console.error('Error checking authentication status:', error);
                setIsAuthenticated(false);
                setUsername('')
            } finally {
                setLoading(false);
                
            }
        }
        checkAuthStatus();
    }, [])


    //Funcion para el registro del usuario

    const registre = async (username:string, email: string, password:string): Promise<{success: boolean, message:string}> => {
        try {
            const response = await fetch('http://localhost:5000/register', {
                method: 'POST',
                credentials: 'include',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({username, email, password})
            })
            if (response.ok){
                const data = await response.json()
                setIsAuthenticated(true)
                setUsername(data.username)
                return {success: true, message: 'Registro Exitoso'}
            } else{
                return {success: false, message: 'Error en el registro' }

            }
        } catch (error) {
            console.error('Error al registro', error)
            return {success: false, message: 'Error de conexion'}
            
        }
    }


    // Funciones de login y logout
    const login = () => setIsAuthenticated(true);
    const logout = () => setIsAuthenticated(false);

    return (
        <AuthContext.Provider value={{ isAuthenticated, loading, login, logout, username, registre, userId }}>
            {children}
        </AuthContext.Provider>
    )
}


export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth debe usarse dentro de un AuthProvider');
    }
    return context;
}