


export interface AuthContextType {
    isAuthenticated: boolean;
    loading: boolean;
    login: () => void;
    logout: () => void;
    username: string;
    registre: (username: string, email: string, password: string) => Promise<{success: boolean, message: string}>;
    userId: number | null;
}