import { createContext, useEffect, useState } from 'react';
import axios from 'axios';

export const UserContext = createContext();

export default function UserProvider({ children }) {
    const [userDetails, setUserDetails] = useState(null);
    const [loading, setLoading] = useState(true);
    const [revision, setRevision] = useState(0);

    useEffect(() => {
        const controller = new AbortController();
        const interceptor = axios.interceptors.response.use(undefined, error => {
            if (error.response?.status === 401) setUserDetails(null);
            return Promise.reject(error);
        });
        axios.get('/api/auth/load', { signal: controller.signal })
            .then(({ data }) => setUserDetails(data))
            .catch(() => setUserDetails(null))
            .finally(() => setLoading(false));
        return () => {
            controller.abort();
            axios.interceptors.response.eject(interceptor);
        };
    }, []);

    if (loading) return <p role="status">Checking session...</p>;
    return (
        <UserContext.Provider value={{
            userDetails, setUserDetails, isLoggedIn: Boolean(userDetails),
            revision, refreshStories: () => setRevision(n => n + 1),
        }}>
            {children}
        </UserContext.Provider>
    );
}
