import React from 'react'

type CustomButtonProps = {
  text?:string
}


const CustomButton:React.FC<CustomButtonProps>= ({text}) => {
  return (
    <button className='hover:bg-green-500 border-[1px] px-5 border-[#fff] rounded-[1px] cursor-pointer hover:text-white roboto py-2 px-3' > {text || 'text'}</button>
  )
}

export default CustomButton