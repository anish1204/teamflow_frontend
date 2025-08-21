import Image from 'next/image';
import React, { useEffect, useState } from 'react';
import AllChats from './AllChats';
import axios from 'axios';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCalendar } from '@fortawesome/free-solid-svg-icons';
import DatePicker from "react-datepicker";
import { useRouter } from 'next/router';
import { io } from "socket.io-client";

const ChatBoard = ({ id }) => {
    const [startDate, setStartDate] = useState(new Date());
    const [myId, setMyId] = useState(null);
    const [socket, setSocket] = useState(null);
    const [messages, setMessages] = useState<any>([]);
    const [msg, setMsg] = useState('');
    const [open, setOpen] = useState(false);
    const [openModal, setOpenModal] = useState(false);
    const router = useRouter();
    const [summary,setSummary] = useState('');

    const generateRoomId = (myId: any, id: any) => {
        let smallNum = Math.min(myId, id).toString();
        let bigNum = Math.max(myId, id).toString();
        console.log(smallNum + '_' + bigNum, 'roomId')
        return smallNum + '_' + bigNum;
    }

    const room = generateRoomId(myId, id);

    useEffect(() => {
        const myUserId = localStorage.getItem("userId");
        if (myUserId) {
            setMyId(parseInt(myUserId));
        }
    }, []);

    useEffect(() => {
        if (!id) {
            console.warn("No user selected yet, skipping socket init");
            return;
        }

        const s = io("http://localhost:8000");

        s.on("connect", () => {
            console.log("✅ Connected:", s.id);
            s.emit("join_room", { room });
            console.log("Joining room:", room);
        });

        s.on("disconnect", () => {
            console.log("❌ Disconnected");
        });

        s.on("room_message", (data) => {
            console.log("📩 Room message:", data);

            setMessages(prev => [
                ...prev,
                {
                    content: data.message,
                    sender_id: parseInt(data.sender),
                    id: Date.now()
                }
            ]);
        });

        setSocket(s);

        return () => {
            s.emit("leave_room", { room });
            s.disconnect();
        };
    }, [id]);


    useEffect(() => {
        if (!id) {
            console.warn("No user selected yet, skipping fetchMessages");
            return;
        }

        const fetchMessages = async () => {
            try {
                const token = localStorage.getItem("AuthToken");
                const res = await axios.get(`http://127.0.0.1:8000/message/messages/${id}`, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                });
                setMessages(res.data);
            } catch (err) {
                console.error("Failed to fetch messages", err);
            }
        };

        fetchMessages();
    }, [id]);


    const sendMessage = () => {
        if (!socket) return;

        const token = localStorage.getItem("AuthToken");
        const userId = localStorage.getItem("userId");

        fetch(`http://127.0.0.1:8000/message/user/${id}`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
                sender_id: userId,
                content: msg,
                receiver_id: id,
            }),
        })
            .then(res => res.json())
            .then(data => {
                console.log("💾 Message saved:", data);

                socket.emit("room_message", {
                    sender: userId,
                    message: msg,
                    room,
                });

                setMsg("");
            });
    };

    const logoutUser = () => {
        localStorage.setItem("userId", "");
        localStorage.setItem("AuthToken", "");
        router.push("/");
    };

    const generateSummary = async () => {
        const token = localStorage.getItem("AuthToken");
        try {
            console.log('Api Hitted');
            const res = await axios.get(`http://127.0.0.1:8000/message/messages/${id}`, {
                headers: { Authorization: `Bearer ${token}` },
            });

            const messages = res.data;

            const summaryRes = await axios.post(
                `http://127.0.0.1:8000/ai/message/summarize`,
                { messages },  // ✅ wrap it in { messages: [...] }
                { headers: { Authorization: `Bearer ${token}` } }
            );
            const summary = summaryRes.data.summary;
            // alert("Summary:\n" + summary);
            setSummary(summary);
        } catch (err) {
            console.error(err);
            alert("Failed to generate summary");
        }
    };

    return (
        <div className='relative flex flex-col justify-between text-black h-full px-1 w-full bg-white'>
            <div
                className={`fixed top-0 right-0 h-full w-[300px] bg-white shadow-lg transition-transform duration-300 ease-in-out
        ${open ? "translate-x-0" : "translate-x-full"}`}
            >
                <div className="p-4 flex justify-between items-center border-b">
                    <h2 className="text-lg font-semibold">Modal Title</h2>
                    <button
                        className="text-gray-500 hover:text-black"
                        onClick={() => setOpen(false)}
                    >
                        ✕
                    </button>
                </div>
                <div className="p-4">
                    <p>{summary ? summary : "Loading"}</p>
                </div>
            </div>

            <div className='w-full py-4 border-b flex items-center justify-between bg-white'>
                <div className='flex items-center gap-2'>
                    <Image className='w-6 h-6' src={"/icons/profile.png"} width={50} height={50} alt="profile" />
                    <p className='text-sm font-medium'>Friend</p>
                </div>
                <div className='flex gap-2'>
                    <div onClick={() => setOpenModal(true)} className='border px-2 py-1 cursor-pointer'>
                        <FontAwesomeIcon icon={faCalendar} />
                    </div>
                    <button onClick={logoutUser} className='bg-green-700 text-white px-2 rounded'>Log Out</button>
                </div>
                {openModal && (
                    <div className='absolute right-8 top-16 p-4 bg-white shadow-lg rounded flex flex-col items-end'>
                        <button
                            onClick={() => setOpenModal(false)}
                            className="text-gray-500 hover:text-red-500 text-sm mb-2"
                        >
                            Close ✕
                        </button>
                        <DatePicker
                            selected={startDate}
                            onChange={(date) => setStartDate(date)}
                            showTimeSelect
                            dateFormat="Pp"
                            className="w-full px-4 py-2 border rounded"
                        />
                    </div>
                )}
            </div>

            <div className='h-full pri-grd w-full overflow-y-auto'>
                <AllChats id={id} messages={messages} myId={myId} />
            </div>

            <div className='flex px-2 py-2 bg-gray-200 gap-2 w-full'>
                <input
                    value={msg}
                    onChange={(e) => setMsg(e.target.value)}
                    className='flex-1 bg-gray-100 px-3 py-2 rounded-full'
                />
                <button
                    onClick={sendMessage}
                    className='px-4 rounded-3xl text-white bg-green-800'
                >
                    Send
                </button>
                <button
                    onClick={() => { generateSummary(); setOpen(true) }}
                    className='px-4 rounded-3xl text-white bg-blue-800'
                >
                    Generate
                </button>
            </div>
        </div>
    );
};

export default ChatBoard;
