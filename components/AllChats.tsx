import React from 'react';

const AllChats:React.FC<any> = ({ id, messages, myId }) => {
  return (
    <div className='flex  lg:h-[80vh] flex-col gap-2 p-3'>
      {messages.map((msg:any, idx:any) => (
        <div
          key={msg.id || idx}
          className={`max-w-[70%] p-2 rounded-md text-sm ${
            msg.sender_id === myId
              ? 'bg-green-100 self-end'
              : 'bg-gray-200 self-start'
          }`}
        >
          {msg.content}
        </div>
      ))}
    </div>
  );
};

export default AllChats;
