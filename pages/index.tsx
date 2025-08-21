import LoginForm from '@/components/LoginForm'
import RegisterForm from '@/components/RegisterForm'
import React, { useState } from 'react'
import { useForm } from 'react-hook-form'

const index = () => {
  const [activeTab, setActiveTab] = useState('Register')
  let formOption = [
    {
      navtab: 'Register',
      form: []
    },
    {
      navtab: 'Login',
      form: []
    },

  ]




  return (
    <div className='min-h-[100vh]  max-lg:px-[2rem] h-[100vh] bg-[#FFFFFF] flex justify-center items-center'>
      <div className='lg:w-[50%] flex flex-col justify-center items-center h-full'>
        <div className='flex lg:my-[2vw] my-[2rem] py-[0.5rem] px-[1rem] gap-[1rem] lg:w-[22vw] lg:px-[0.8vw] lg:py-[0.4vw] border-[#9181F4] border-[1px] rounded-[35px] lg:gap-[1.3vw] '>
          {
            formOption.map((item, index) => (
              <div onClick={() => { setActiveTab(item?.navtab) }} key={index} className={` content-sm cursor-pointer flex rounded-[35px] px-[2rem] py-[0.5rem] lg:px-[1vw] lg:py-[0.7vw] text-center items-center justify-center w-[50%] ${activeTab !== item?.navtab ? "d  primary-color" : "d  !text-white pri-grd primary-color"}   border-[1px] lg:px-[1vw] roboto text-[1.5vw]`}>
                {item?.navtab}
              </div>
            ))
          }
        </div>
        <div className='lg:h-[16.719vw]'>
          <p className='roboto uppercase lg:text-[2vw] font-medium'>
            {activeTab === 'Register' ? 'Register' : 'Login'}
          </p>
          <p className='text-gray-500 content-sm'>
            Start Here with your emailId and Password
          </p>
          {
            activeTab === 'Register' ? (<RegisterForm setActiveTab={setActiveTab} />) : (<LoginForm />)
          }
        </div>

      </div>

      <div className='lg:w-[50%] bg-gradient-to-r from-[#9181F4] to-[#5038ED]  h-[100%]'>


      </div>

      {/* <div className='lg:w-[33vw] rounded-3xl lg:min-h-[30vw] border-[2px] overflow-hidden bg-[#6453cf66] border-[#6d59ef]'>
        <div className='flex h-[10%] w-full justify-evenly items-center'>
          {
            formOption.map((item, index) => (
              <div onClick={()=>{setActiveTab(item?.navtab)}} key={index} className={`cursor-pointer flex  w-full text-center items-center justify-center ${activeTab === item?.navtab ? "activetab primary-color" : "text-black"}  roboto text-[1.5vw]`}>
                {item?.navtab}
              </div>
            ))
          }
        </div>
        <div className='h-[25vw]'>

        {
          activeTab==='Register' ? (<RegisterForm/>) : (<LoginForm/>)
        }
        </div>
      </div> */}
    </div>
  )
}

export default index