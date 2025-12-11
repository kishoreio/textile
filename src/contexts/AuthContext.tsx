import React, { createContext, useContext, useState, type ReactNode } from 'react'

interface User {
    id: string
    name: string
    email: string
    role: string
}

interface AuthContextType {
    user: User | null
    login: (email: string, password: string) => Promise<void>
    logout: () => Promise<void>
    isAuthenticated: boolean
    isLoading: boolean
    error: string | null
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function useAuth() {
    const context = useContext(AuthContext)
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider')
    }
    return context
}

interface AuthProviderProps {
    children: ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
    const [user, setUser] = useState<User | null>(null)
    const [isLoading, setIsLoading] = useState(true) // Start with true to indicate initial load
    const [error, setError] = useState<string | null>(null)

    const login = async (email: string, _password: string) => {
        setIsLoading(true)
        setError(null)
        try {
            // Demo: Accept any email and password
            await new Promise(resolve => setTimeout(resolve, 500))

            // Mock user data using the provided email
            const mockUser: User = {
                id: '1',
                name: 'Henry Sage',
                email: email,
                role: 'Operations Officer'
            }

            setUser(mockUser)
            localStorage.setItem('auth_user', JSON.stringify(mockUser))
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Login failed'
            setError(errorMessage)
            throw new Error(errorMessage)
        } finally {
            setIsLoading(false)
        }
    }

    const logout = async () => {
        try {
            setIsLoading(true)
            setUser(null)
            localStorage.removeItem('auth_user')
            // Add any additional cleanup here (e.g., clear other storage, reset state)
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Logout failed'
            setError(errorMessage)
            throw new Error(errorMessage)
        } finally {
            setIsLoading(false)
        }
    }

    // Check for existing session on mount
    React.useEffect(() => {
        try {
            const savedUser = localStorage.getItem('auth_user')
            if (savedUser) {
                const parsedUser = JSON.parse(savedUser) as User
                setUser(parsedUser)
            }
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Failed to restore session'
            setError(errorMessage)
            // Clear potentially corrupted data
            localStorage.removeItem('auth_user')
        } finally {
            setIsLoading(false)
        }
    }, [])

    const value: AuthContextType = {
        user,
        login,
        logout,
        isAuthenticated: !!user,
        isLoading,
        error
    }

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    )
}
