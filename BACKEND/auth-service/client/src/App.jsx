import { useState } from 'react'
import { Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register';
import axios from 'axios';
import { Toaster } from 'react-hot-toast'
import { UserContextProvider } from '../context/userContext'

import './App.css'
import './main.css'
import './colors.css'
import Dashboard from './pages/Dashboard'
import Profile from './pages/Profile/Profile'

axios.defaults.baseURL = 'http://localhost:8000';
axios.defaults.withCredentials = true

function App() {

  return (
    <UserContextProvider>
      <div className="App">
     <Toaster position='bottom right' toastOptions={{duration: 2500}} />
     <Routes>
      <Route path='/' element={<Home />} />
      <Route path='/register' element={<Register />} />
      <Route path='/login' element={<Login />} />
      <Route path='/dashboard' element={<Dashboard />} />
      <Route path='/profile' element={<Profile />} />
     </Routes>
    </div>
    </UserContextProvider>
  )
}

export default App
