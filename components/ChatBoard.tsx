import Image from 'next/image';
import React, { useEffect, useState } from 'react';
import AllChats from './AllChats';
import axios from 'axios';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCalendar } from '@fortawesome/free-solid-svg-icons';
import DatePicker from "react-datepicker";
import { useRouter } from 'next/router';
import socket from '../lib/socket'; // ✅ shared socket instance

interface ChatProps {
    id: any
}

const ChatBoard: React.FC<ChatProps> = ({ id }) => {
    const [startDate, setStartDate] = useState<any>(new Date());
    const [myId, setMyId] = useState<number | null>(null);
    const [messages, setMessages] = useState<any[]>([]);
    const [msg, setMsg] = useState('');
    const [open, setOpen] = useState(false);
    const [openModal, setOpenModal] = useState(false);
    const router = useRouter();
    const [summary, setSummary] = useState('');

    // 🟢 Popup states
    const [notifications, setNotifications] = useState<any[]>([]);
    const [showNotifPopup, setShowNotifPopup] = useState(false);

    const generateRoomId = (myId: any, id: any) => {
        let smallNum = Math.min(myId, id).toString();
        let bigNum = Math.max(myId, id).toString();
        return `${smallNum}_${bigNum}`;
    };

    // 🟢 Load my userId
    useEffect(() => {
        const myUserId = localStorage.getItem("userId");
        if (myUserId) setMyId(parseInt(myUserId));
    }, []);

    // 🟢 Join rooms + set up socket listeners
    useEffect(() => {
        if (!myId) return;

        // Join personal room (for AI notifications)
        socket.emit("join", { room: `user_${myId}` });
        console.log("🟢 Joined personal room:", `user_${myId}`);

        // Join chat room if chatting
        if (id) {
            const room = generateRoomId(myId, id);
            socket.emit("join_room", { room });
            console.log("💬 Joined chat room:", room);
        }

        // 🟢 Listen for chat messages
        socket.on("room_message", (data) => {
            console.log("📩 Room message:", data);
            setMessages((prev) => [
                ...prev,
                { content: data.message, sender_id: parseInt(data.sender), id: Date.now() },
            ]);
        });

        // 🟢 Listen for AI meeting notifications
        socket.on("new_notification", (data) => {
            console.log("📅 New notification:", data);

            // Add to stack with a unique ID
            setNotifications((prev) => [...prev, { ...data, id: Date.now() }]);

            // Auto-dismiss after 10 seconds
            setTimeout(() => {
                setNotifications((prev) => prev.filter((n) => n.id !== data.id));
            }, 10000);
        });

        return () => {
            if (id) socket.emit("leave_room", { room: generateRoomId(myId, id) });
            socket.off("room_message");
            socket.off("new_notification");
        };
    }, [myId, id]);

    // 🟢 Auto-close popup after 10s if ignored
    useEffect(() => {
        if (showNotifPopup) {
            const timer = setTimeout(() => setShowNotifPopup(false), 10000);
            return () => clearTimeout(timer);
        }
    }, [showNotifPopup]);

    // 🟢 Fetch messages
    useEffect(() => {
        if (!id) return;
        const fetchMessages = async () => {
            try {
                const token = localStorage.getItem("AuthToken");
                const res = await axios.get(`http://127.0.0.1:8000/message/messages/${id}`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                setMessages(res.data);
            } catch (err) {
                console.error("Failed to fetch messages", err);
            }
        };
        fetchMessages();
    }, [id]);

    // 🟢 Send message
    const sendMessage = async () => {
        const token = localStorage.getItem("AuthToken");
        const userId = localStorage.getItem("userId");
        if (!token || !userId || !msg) return;

        try {
            await fetch(`http://127.0.0.1:8000/message/user/${id}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ sender_id: userId, content: msg, receiver_id: id }),
            });

            socket.emit("room_message", { sender: userId, message: msg, room: generateRoomId(myId, id) });
            setMsg("");
        } catch (err) {
            console.error("Message send error:", err);
        }
    };

    const logoutUser = () => {
        localStorage.clear();
        router.push("/");
    };

    // 🟢 Summarize + trigger AI schedule
    const generateSummary = async () => {
        const token = localStorage.getItem("AuthToken");

        try {
            console.log("📡 Fetching messages...");
            const res = await axios.get(`http://127.0.0.1:8000/message/messages/${id}`, {
                headers: { Authorization: `Bearer ${token}` },
            });

            const messages = res.data;
            const summaryRes = await axios.post(
                `http://127.0.0.1:8000/ai/message/summarize`,
                { messages },
                { headers: { Authorization: `Bearer ${token}` } }
            );

            const summary = summaryRes.data.summary;
            setSummary(summary);
            setOpen(true);

            // 🟢 Detect meeting info and show popup (no API call yet)
            if (summary?.meeting && summary.meeting.Date && summary.meeting.Time) {
                console.log("📅 Meeting detected in AI summary:", summary.meeting);

                const newNotif = {
                    id: Date.now(),
                    title: "AI Meeting Suggestion",
                    date: summary.meeting.Date,
                    time: summary.meeting.Time,
                    available: true,
                    notification_id: Math.floor(Math.random() * 10000), // temporary local ID
                };

                setNotifications((prev) => [...prev, newNotif]);
            }

        } catch (err) {
            console.error("❌ Error summarizing conversation:", err);
            alert("Failed to generate summary");
        }
    };


    // 🟢 Respond to meeting popup
const respondToMeeting = async (response: "yes" | "no", notification_id: number) => {
    console.log("🧭 User responded:", response, "for notif:", notification_id);

    try {
        const token = localStorage.getItem("AuthToken");
        const notif = notifications.find((n) => n.notification_id === notification_id);

        if (!notif || !myId) return;

        // 🟢 Send meeting confirmation request to backend
        const suggestPayload = {
            user_id: myId,
            date: notif.date,
            time: notif.time,
        };

        const res = await axios.post(
            "http://127.0.0.1:8000/api/schedule/suggest",
            suggestPayload,
            {
                headers: { Authorization: `Bearer ${token}` },
            }
        );

        const data = res.data;
        console.log("✅ Suggest API response:", data);

        // ✅ Check backend availability response
        const isAvailable =
            typeof data.available === "boolean"
                ? data.available
                : data.available?.available ?? false;
        const conflictTime = data.conflict_time ?? data.available?.conflict_time ?? null;

        if (!isAvailable) {
            alert(`⚠️ ${data.message || `Slot unavailable at ${conflictTime || notif.time}`}`);
            // Optionally mark notification as unavailable
            setNotifications((prev) =>
                prev.map((n) =>
                    n.notification_id === notification_id
                        ? { ...n, available: false, conflictTime }
                        : n
                )
            );
            return;
        }

        // ✅ If slot created successfully, remove it from the list
        alert(`✅ Meeting scheduled successfully on ${notif.date} at ${notif.time}.`);
        setNotifications((prev) =>
            prev.filter((n) => n.notification_id !== notification_id)
        );
    } catch (err: any) {
        console.error("❌ Response error:", err);
        alert(
            err.response?.data?.detail ||
                "❌ Something went wrong while scheduling the meeting."
        );
    }
};






    return (
        <div className="relative flex flex-col justify-between text-black h-full px-1 w-full bg-white">

            {/* 🟢 Stackable Teams-Style Toasts */}
            <div className="fixed bottom-6 right-6 flex flex-col gap-3 z-[1000]">
                {notifications.map((notif) => (
                    <div
                        key={notif.id}
                        className="relative bg-white shadow-2xl border border-gray-200 rounded-2xl p-4 w-72 animate-fadeInOut transition-all duration-500 ease-in-out"
                    >
                        <button
                            onClick={() =>
                                setNotifications((prev) => prev.filter((n) => n.id !== notif.id))
                            }
                            className="absolute top-2 right-3 text-gray-400 hover:text-gray-700 text-xs"
                        >
                            ✕
                        </button>

                        <h3 className="text-sm font-semibold mb-2 text-gray-800 flex items-center gap-2">
                            📅 New Meeting Suggestion
                        </h3>

                        <div className="text-xs text-gray-600 mb-3">
                            <strong>{notif.title}</strong><br />
                            <strong>Date:</strong> {notif.date}<br />
                            <strong>Time:</strong> {notif.time}<br />
                            {notif.available ? (
                                <p className="text-green-600 font-semibold mt-1">✅ Slot available</p>
                            ) : (
                                <p className="text-red-600 font-semibold mt-1">
                                    ❌ Slot unavailable
                                    {notif.conflictTime ? ` — conflict near ${notif.conflictTime}` : ""}
                                </p>
                            )}
                        </div>

                        <div className="flex justify-end gap-2">
                            <button
                                onClick={() => respondToMeeting("no", notif.notification_id)}
                                className="px-3 py-1 text-xs rounded-full bg-gray-200 text-gray-700 hover:bg-gray-300 transition"
                            >
                                No
                            </button>
                            <button
                                onClick={() => respondToMeeting("yes", notif.notification_id)}
                                className="px-3 py-1 text-xs rounded-full bg-green-600 text-white hover:bg-green-700 transition"
                            >
                                Yes
                            </button>
                        </div>

                    </div>
                ))}
            </div>



            {/* 🧭 Top bar */}
            <div className="w-full py-4 border-b flex items-center justify-between bg-white">
                <div className="flex items-center gap-2">
                    <Image className="w-6 h-6" src={"/icons/profile.png"} width={50} height={50} alt="profile" />
                    <p className="text-sm font-medium">Friend</p>
                </div>
                <div className="flex gap-2 relative">
                    <div onClick={() => setOpenModal(true)} className="border px-2 py-1 cursor-pointer relative">
                        <FontAwesomeIcon icon={faCalendar} />
                    </div>
                    <button onClick={logoutUser} className="bg-green-700 text-white px-2 rounded">Log Out</button>
                </div>

                {openModal && (
                    <div className="absolute right-8 top-16 p-4 bg-white shadow-lg rounded flex flex-col items-end">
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

            {/* 💬 Chat messages */}
            <div className="h-full pri-grd w-full overflow-y-auto">
                <AllChats id={id} messages={messages} myId={myId} />
            </div>

            {/* ✉️ Message input */}
            <div className="flex px-2 py-2 bg-gray-200 gap-2 w-full">
                <input
                    value={msg}
                    onChange={(e) => setMsg(e.target.value)}
                    className="flex-1 bg-gray-100 px-3 py-2 rounded-full"
                />
                <button onClick={sendMessage} className="px-4 rounded-3xl text-white bg-green-800">
                    Send
                </button>
                <button onClick={() => { generateSummary(); setOpen(true); }} className="px-4 rounded-3xl text-white bg-blue-800">
                    Generate
                </button>
            </div>
        </div>
    );
};

export default ChatBoard;
