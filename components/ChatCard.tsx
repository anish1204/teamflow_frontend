import { faUser } from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import Image from 'next/image'
import React from 'react'

interface ChatCardProps {
  data: {
    email: string
    id: number
    name: string
    username: string
  }
}

const ChatCard: React.FC<ChatCardProps> = ({ data }) => {
  return (
    <div className='flex cursor-pointer shadow-xl items-center px-3 gap-[0.5rem] lg:gap-[0.5vw] lg:px-[1.2vw] py-2 border-[1px] border-[#eaeaea] rounded-2xl'>
       <div className='border-black border-[0.1rem] lg:border-[1.5px] lg:py-[0.3vw] lg:px-[0.6vw] rounded-full'>
       <FontAwesomeIcon icon={faUser} />
       </div>
      <div>
        <p className=' text-[13px] text-black roboto lg:text-[1vw]'>{data?.name}</p>
        <p className='text-[11px] text-black roboto lg:text-[0.8vw]'>
          Are you up for a quick Call?
        </p>
      </div>
    </div>
  )
}

export default ChatCard