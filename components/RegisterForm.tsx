import React from 'react';
import { useForm } from 'react-hook-form';
import CustomButton from './CustomButton';
import { useRouter } from 'next/router';
import axios from 'axios';

type FormFields = {
    Name: string;
    username: string;
    password: string;
    email: string;
};
type Props = {
  setActiveTab: (tab: string) => void;
};


const RegisterForm:React.FC<Props> = (setActiveTab: Props) => {
    let router = useRouter();
    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<FormFields>({
        defaultValues: {
            Name: '',
            username: '',
            password: '',
            email: '',
        },
    });

    const onSubmit = (data: FormFields) => {
        let userData = {
            username: data?.username,
            email: data?.email,
            name: data?.Name,
            password: data?.password,
            role: 'user'
        }
        console.log('Form submitted:', userData);
        axios.post(`http://127.0.0.1:8000/auth/register`, userData)
    };

    const formData = [
        {
            name: 'Name' as const,
            type: 'text',
            placeholder: 'Your Name',
            validation: { required: 'Name is required' },
        },
        {
            name: 'username' as const,
            type: 'text',
            placeholder: 'Your Username',
            validation: { required: 'Username is required' },
        },
        {
            name: 'email' as const,
            type: 'email',
            placeholder: 'Your Email',
            validation: {
                required: 'Email is required',
                pattern: {
                    value: /^[^@ ]+@[^@ ]+\.[^@ .]{2,}$/,
                    message: 'Invalid email format',
                },
            },
        },
        {
            name: 'password' as const,
            type: 'password',
            placeholder: 'Enter Your Password',
            validation: {
                required: 'Password is required',
                minLength: {
                    value: 6,
                    message: 'Password must be at least 6 characters',
                },
            },
        },
    ];

    return (
        <form
            onSubmit={handleSubmit(onSubmit)}
            className="flex lg:w-[23vw] h-full justify-evenly lg:mt-[0.7vw] items-center flex-col gap-[0.5vw]"
        >
            {formData.map((item, index) => (
                <div key={index} className="w-full flex flex-col items-center">
                    <input
                        {...register(item.name, item.validation)}
                        className="min-w-[100%] px-[1vw] content-sm py-3 border-[1px] rounded-md focus:outline-none  "
                        placeholder={item.placeholder}
                        type={item.type}
                    />
                    {errors[item.name] && (
                        <span className="text-red-500 w-[80%] text-start text-sm mt-1">
                            {errors[item.name]?.message}
                        </span>
                    )}
                </div>
            ))}
            <button type='submit' className='pri-grd border-[1px] px-5 border-[#fff] rounded-[1px] cursor-pointer rounded-xl text-white roboto py-2 px-3 content-sm' > Register Now</button>
            {/* <CustomButton  text="Submit" /> */}
            {/* <p className="content-sm">
                Haven't Registered Yet{" "}
                <span
                    onClick={() => setActiveTab('Login')}
                    className="cursor-pointer border-b-[1px] border-[#000]"
                >
                    Click Here
                </span>
            </p> */}

        </form>
    );
};

export default RegisterForm;
