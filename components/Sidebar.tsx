import Image from 'next/image'
import React, { useEffect, useState } from 'react'
import ChatCard from './ChatCard'

import axios from 'axios'


import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faPlus, faUser, faXmark } from '@fortawesome/free-solid-svg-icons'
type User = {
    email: string
    id: Number
    name: string
    username: string
}

interface SideBarProps {
    setId:any,
    data: any
}
const Sidebar: React.FC<SideBarProps> = ({ setId, data }) => {

    const [friendData, setFriendData] = useState([])
    const [modal, setModal] = useState(false);
    const [newFriend, setNewFriend] = useState('')
    useEffect(() => {
        const fetchAllFriends = async () => {
            const token = localStorage.getItem("AuthToken")

            const response = await axios.get("http://127.0.0.1:8000/auth/friend/list", {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            })
            console.log(response.data, 'resp3')
            setFriendData(response.data)
        }
        fetchAllFriends()

    }, [data])
    const addFriend = async () => {
        const token = localStorage.getItem("AuthToken")
        try {
            const response = await axios.post(`http://127.0.0.1:8000/auth/friend/add/${newFriend}`, {

            },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    }
                },);
            console.log('Friend added:', response.data);
            setModal(false);
        }
        catch (err: any) {
            console.log(err);
        }

    }

    return (
        <div className='flex flex-col overflow-y-hidden h-screen'>
            {
                modal && (
                    <div className="fixed inset-0 flex items-center justify-center bg-[#ffffff9a] bg-opacity-20 z-50">
                        <div className="bg-white rounded-lg shadow-lg p-6 w-[90%] max-w-md">
                            <div onClick={() => { setModal(!modal) }} className='w-full flex justify-end'>
                                <FontAwesomeIcon icon={faXmark} />
                            </div>
                            <h2 className="text-xl font-semibold mb-4">Add Friend</h2>

                            <div className="space-y-3">
                                <input
                                    onChange={(e: any) => { setNewFriend(e?.target?.value) }}
                                    type="text"
                                    placeholder="UserName"
                                    className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring focus:ring-blue-300"
                                />
                                {/* <input
                            type="email"
                            placeholder="Enter email"
                            className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring focus:ring-blue-300"
                        />
                        <input
                            type="password"
                            placeholder="Enter password"
                            className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring focus:ring-blue-300"
                        /> */}
                                <div className='w-full flex justify-center'>

                                    <button
                                        onClick={() => { addFriend() }}
                                        className="w-fit lg:px-[1.3vw] cursor-pointer pri-grd text-white py-2 rounded hover:bg-blue-700 transition"
                                    >
                                        Submit
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )
            }


            <div className='flex px-3 my-1 py-2  justify-start gap-[0.5vw] items-center flex '>
                <div className='border-blue-700 border-[0.1rem] lg:border-[2px] lg:py-[0.3vw] lg:px-[0.6vw] rounded-full'>
                    <FontAwesomeIcon icon={faUser} />
                </div>
                <p className='text-[16px] capitalize  lg:text-[1.5vw]'>
                    {data?.name}
                </p>
            </div>
            {/* Friends */}
            <div onClick={() => { setModal(true) }} className='flex pri-grd cursor-pointer items-center px-3 lg:mx-[0.2vw] gap-[0.5rem] lg:gap-[0.5vw] lg:px-[1.2vw] py-2 border-[0.1px] border-gray-500 text-white robot lg:text-[1vw] font-medium rounded-xl'>
                Add Friend
                <FontAwesomeIcon icon={faPlus} />
            </div>
            {friendData &&
                friendData?.map((item: any, index: any) => (
                    <div className='lg:px-[0.4vw] lg:mt-[1vw]' key={index} onClick={() => { setId(item.id) }}>
                        <ChatCard data={item} />
                    </div>
                )
                )
            }
        </div>
    )
}

export default Sidebar