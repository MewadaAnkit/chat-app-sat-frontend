import { useState } from 'react'
import axios from 'axios'
const Login = ({ onLogin }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('')
    const [name, setName] = useState('')
    const [isRegister, setIsRegister] = useState(false)

    const login = async () => {
        try {
            if (!email.trim() || !password.trim()) {
                alert('Please provide creds ')
                return
            }
            const data = { email, password }
            const response = await axios.post('http://localhost:7000/api/auth/login', data)
            if (response.data.status === 400) {
                alert('Invalid cred please try again ')
                return
            }
            const token = response.data.token
            const user = response.data.data
            localStorage.setItem('token', token)
            localStorage.setItem('user', JSON.stringify(user))
            if (onLogin) onLogin(user)
        } catch (error) {
            console.log(error, 'error ')
        }
    }

    const register = async () => {
        try {
            if (!name.trim() || !email.trim() || !password.trim()) {
                alert('all fields required')
                return
            }
            const data = { name, email, password, role: 'user' }
            const res = await axios.post('http://localhost:7000/api/auth/register', data)
            if (res.data.status === 200) {
                alert('registered successfully, please login')
                setIsRegister(false)
            }
        } catch (err) {
            console.error(err)
        }
    }

    return (
        <div className="login-box">
            {isRegister && (
                <input value={name} onChange={e => setName(e.target.value)} placeholder='name' />
            )}
            <input value={email} onChange={e => setEmail(e.target.value)} placeholder='email' />
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder='password' />
            {isRegister ? (
                <button onClick={register}>Register</button>
            ) : (
                <button onClick={login}>Login</button>
            )}
            <p onClick={() => setIsRegister(prev => !prev)} className="toggle-link">
                {isRegister ? 'Already have account? Login' : 'New user? Register'}
            </p>
        </div>
    )
}

export default Login
