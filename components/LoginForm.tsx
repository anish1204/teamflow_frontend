import React from 'react'
import { useForm } from 'react-hook-form'
import axios from 'axios'
import CustomButton from './CustomButton'
import { useRouter } from 'next/router'

type LoginFormInputs = {
  username: string
  password: string
}

const LoginForm = () => {
    let router = useRouter()
  const {
    register,
    handleSubmit,
    formState: { errors,isSubmitting },
  } = useForm<LoginFormInputs>({
    defaultValues: {
      username: '',
      password: '',
    },
  })

  const onSubmit = async (data: LoginFormInputs) => {
    try {
      const response = await axios.post('http://127.0.0.1:8000/auth/login', data)
      localStorage.setItem("AuthToken", response?.data?.access_token)
      console.log(data,'tet')
      router.push('/dashboard')
      // You can store the token in localStorage or context here
    } catch (error) {
      console.error('Login failed:', error)
    }
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className='flex lg:w-[23vw] h-full justify-evenly items-center flex-col gap-[0.2vw] '
    >
      <input
        className='min-w-[100%] flex px-[1vw] py-3 min-h-[0.5vw] border-[1.5px] rounded-md'
        placeholder='Your Username'
        type='text'
        {...register('username', { required: 'Username is required' })}
      />
      {errors.username && (
        <span className='text-red-500 text-sm'>{errors.username.message}</span>
      )}

      <input
        className='min-w-[100%] flex px-[1vw] py-3 min-h-[0.5vw] border-[1.5px] rounded-md'
        placeholder='Enter Your Password'
        type='password'
        {...register('password', { required: 'Password is required' })}
      />
      {errors.password && (
        <span className='text-red-500 text-sm'>{errors.password.message}</span>
      )}

       <button disabled={isSubmitting} className='pri-grd rounded-xl border-[1px] px-5 border-[#fff]  cursor-pointer text-white roboto py-2 px-3' > {'Submit'}</button>
    </form>
  )
}

export default LoginForm
