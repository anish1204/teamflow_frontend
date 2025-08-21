'use client'
import ChatBoard from '@/components/ChatBoard'
import Sidebar from '@/components/Sidebar'
import axios from 'axios'
import React, { useEffect, useState } from 'react'

const Dashboard = () => {

    type User = {
        email: string
        id: Number
        name: string
        username: string
    }
    const [user, setUser] = useState({})
    const [id,setId] = useState();

    useEffect(() => {
        const fetchUser = async () => {
            try {
                const token = localStorage.getItem("AuthToken")

                const response = await axios.get("http://127.0.0.1:8000/auth/me", {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                })

                console.log("Logged in user:", response.data)
                let customData = {
                    id:response?.data?.id,
                    email:response?.data?.email,
                    name:response?.data?.name,
                    username:response?.data?.username,
                }
                localStorage.setItem("userId", response?.data?.id)
                setUser(customData);
            } catch (error) {
                console.error("Error fetching user:", error)
                // Optionally redirect to login page
            }
        }

        fetchUser()
    }, [])

    // console.log(user,'user')
    // @router.get("/messages/{reciever_id}")

    return (
        <section className='min-h-[100vh] bg-blue-950'>
            <div className='flex w-full'>
                <div className='lg:w-[20%] bg-white'>
                    <Sidebar setId={setId} data={user}  />
                </div>
                <div className='w-full lg:w-[80%]'>
                    <ChatBoard id={id} />
                </div>
            </div>
        </section>
    )
}

export default Dashboard
