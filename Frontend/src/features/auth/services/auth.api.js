
import axios from "axios"

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000"

export async function register({ username, email, password }) {
    const response = await axios.post(
        `${API_URL}/api/auth/register`,
        { username, email, password },
        { withCredentials: true }
    )

    return response.data
}

export async function login({ email, password }) {
    const response = await axios.post(
        `${API_URL}/api/auth/login`,
        { email, password },
        { withCredentials: true }
    )

    return response.data
}

export async function logout() {
    const response = await axios.post(
        `${API_URL}/api/auth/logout`,
        {},
        { withCredentials: true }
    )

    return response.data
}

export async function getMe() {
    const response = await axios.get(
        `${API_URL}/api/auth/get-me`,
        { withCredentials: true }
    )

    return response.data
}
