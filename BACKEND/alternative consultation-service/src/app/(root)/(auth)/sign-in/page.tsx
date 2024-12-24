"use client";
import { useSession, signIn, signOut } from "next-auth/react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import Image from "next/image";

export default function SignInPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { data: session } = useSession();
  if (session) {
    return (
      <>
        Signed in as {session.user.email} <br />
        <p>{session.expires}</p>
        <button onClick={() => signOut()}>Sign out</button>
        <div>
          <h1></h1>
        </div>
      </>
    );
  }

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    toast.promise(
      signIn("credentials", {
        identifier: email,
        password: password,
        redirect: false,
      }),
      {
        pending: "Signing in...",
        success: "Signed in successfully",
        error: "Failed to sign in",
      }
    );
    router.replace("/");
  };
  return (
    <div className="flex flex-col text-center m-auto lg:w-1/3">
      <text className=" text-1xl primary-text m-3">Please login to continue</text>
      <form className=" flex flex-col text-center ">
        <input
          onChange={(e) => setEmail(e.target.value)}
          type="email"
          placeholder="Email"
          className="border sign-input border-black rounded-md p-2 my-2"
        />
        <input
          onChange={(e) => setPassword(e.target.value)}
          type="password"
          placeholder="Password"
          className="border sign-input border-black rounded-md p-2 my-2"
        />
        <button
          onClick={handleSubmit}
          className="blue-bg font-semibold px-5 py-1 rounded-md"
        >
          Sign In
        </button>
      </form>
      <p className="m-2">
        Having issues? {" "}
        <a className="text-blue-500 semi-bold" href="/sign-up">
          Sign Up
        </a>
      </p>
    </div>
  );
};

