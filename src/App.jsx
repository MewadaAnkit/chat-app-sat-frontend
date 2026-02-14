import { useState, useEffect, useRef } from 'react'
import axios from 'axios'
import { socket } from './socket'
import './App.css'
import Login from './components/Login'

function App() {
  const [currentUser, setCurrentUser] = useState(null)
  const [users, setUsers] = useState([])
  const [selectedUser, setSelectedUser] = useState(null)
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const messagesEndRef = useRef(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  useEffect(() => {
    const token = localStorage.getItem('token')
    const stored = localStorage.getItem('user')
    if (token && stored) {
      const user = JSON.parse(stored)
      setCurrentUser(user)
      socket.connect()
      socket.emit('join', user._id)
      fetchUsers(token)
    }

    const handlePrivate = (data) => {
      // only append if chat is open with that user
      if (selectedUser && data.from === selectedUser._id) {
        setMessages(prev => [...prev, { ...data, incoming: true }])
      }
    }

    if (selectedUser) {
      fetchMessages(selectedUser._id)
    }

    socket.on('private_message', handlePrivate)
    return () => {
      socket.off('private_message', handlePrivate)
    }
  }, [selectedUser])

  const fetchMessages = async (userId) => {
    try {
      const token = localStorage.getItem('token')
      const res = await axios.get(`http://localhost:7000/api/messages/${userId}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      const formatted = res.data.map(m => ({
        ...m,
        incoming: m.sender !== currentUser._id
      }))
      setMessages(formatted)
    } catch (err) {
      console.error('failed loading messages', err)
    }
  }

  const fetchUsers = async (token) => {
    try {
      const res = await axios.get('http://localhost:7000/api/users', {
        headers: { Authorization: `Bearer ${token}` }
      })
      setUsers(res.data)
    } catch (err) {
      console.error('failed loading users', err)
    }
  }

  const handleLogin = (user) => {
    setCurrentUser(user)
    socket.connect()
    socket.emit('join', user._id)
    const token = localStorage.getItem('token')
    fetchUsers(token)
  }

  const selectUser = (user) => {
    setSelectedUser(user)
    setMessages([])
  }

  const sendPrivate = () => {
    if (input.trim() && selectedUser) {
      socket.emit('private_message', { to: selectedUser._id, msg: input })
      setMessages(prev => [...prev, { from: currentUser._id, msg: input, time: new Date(), incoming: false }])
      setInput('')
    }
  }

  return (
    <div className="app-root">
      {!currentUser ? (
        <Login onLogin={handleLogin} />
      ) : (
        <div className="chat-container">
          <div className="user-list">
            <h4>Users</h4>
            {users.map(u => (
              <div key={u._id} className="user-item" onClick={() => selectUser(u)}>
                {u.name || u.email}
              </div>
            ))}
          </div>
          {selectedUser && (
            <div className="chat-window">
              <h3>Chat with {selectedUser.name || selectedUser.email}</h3>
              <div className="messages">
                {messages.map((m, i) => (
                  <div key={i} className={m.incoming ? 'received' : 'sent'}>{m.msg}</div>
                ))}
                <div ref={messagesEndRef} />
              </div>
              <div className="input-area">
                <input
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  placeholder="Type a message"
                />
                <button onClick={sendPrivate}>Send</button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default App
