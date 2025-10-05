"use client"

import { Input } from "@/components/ui/input";

import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { useState } from "react";

export default function Home() {
  const { data: session } = authClient.useSession() 

  const[email,setEmail]= useState("");
  const[name,setname]= useState("");
  const[password,setpassword]= useState("");

  const onSubmit = ()=>{
    authClient.signUp.email({
      email,
      name,
      password
    },{
      onError: () => {
        window.alert("Something went wrong");
      },
      onSuccess: () => {
        window.alert("Succes");
      }
    })
  }

  const onLogin = ()=>{
    authClient.signIn.email({
      email,
      password
    },{
      onError: () => {
        window.alert("Something went wrong");
      },
      onSuccess: () => {
        window.alert("Succes");
      }
    })
  }
  
  if (session){
    return (
      <div className="flex flex-col p-4 gap-y-4">
        <p>Logged in as {session.user.name}</p>
        <Button onClick={()=> authClient.signOut()}>
          Sign Out
          </Button>
      </div>
    );
  }

  return (
    <div className="fleex flex-col gap-y-10">
      <div className="p-4 flex flex-col gap-y-4">
        <Input 
          placeholder="Name" 
          value={name} 
          onChange={(e)=> setname(e.target.value)}
        />
        <Input 
          placeholder="email" 
          value={email} 
          onChange={(e)=> setEmail(e.target.value)}
        />
        <Input 
          placeholder="password" 
          type="password" 
          value={password} 
          onChange= {(e)=> setpassword(e.target.value)}
        />
        <Button onClick={onSubmit}>
          Create User
        </Button>
      </div>
      <div className="p-4 flex flex-col gap-y-4">
        <Input 
          placeholder="email" 
          value={email} 
          onChange={(e)=> setEmail(e.target.value)}
        />
        <Input 
          placeholder="password" 
          type="password" 
          value={password} 
          onChange= {(e)=> setpassword(e.target.value)}
        />
        <Button onClick={onLogin}>
          Login
        </Button>
      </div>
    </div>
  );
}
