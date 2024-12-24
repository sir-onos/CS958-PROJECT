"use client";
import styled from "styled-components";

export const colors ={
    primary: "#546371",
    theme: "#be185d",
    light1: "#f3f4f6",
    light2: "#ese7eb",
    dark1: "#1f2937",
    dark2: "#4b5563",
    dark3: "#9ca3af",
    red: "#dc2626",
    green: "#00d67d",
}

export const MainHead = styled.div`
  width:100%;
  padding-top:1em;
  top: 0;
  padding-bottom:1em;
  display:flex;
  z-index: 999;
  align-items:center;
  justify-content:center;
  box-shadow: 0 1px 6px 0 #e3e6eb;
`;

export const MgAuto = styled.div`
  margin: 0 auto;
`;

export const EditPortal = styled.div`
  position: fixed;
  width: 100%;
  height: 100%;
  bottom: -2em;
  left: 0;
//   background: red;
`;

export const LoginPortal = styled.div`
    padding-top:2em;
    padding-bottom:2em;
    padding-left:2em;
    padding-right:2em;
    width:23em;
    border-radius:10px;
    margin: '0 auto'
`;

export const Input = styled.input`
    outline:0;
    width:${(props) => props.size}em;
    margin-left:${(props) => props.left}em;
    height:2.5em;
    font-size: 1em;
    text-indent:1em;
    border-radius:7px
`;

export const InfoContainer = styled.div`
    padding-top:2.5em;
    padding-bottom:3em
`;

export const SpanHead = styled.div`
    float: left;
    width:100%;
`;

export const CardList = styled.div`
    float:left;
`;

export const ListIndicator = styled.div`
    width:.7em;
    height:.7em;
    border-radius:2em
`;

export const CardInfo = styled.div`
    float:left;
    width:50%
`;

export const FsLarge = styled.text`
    font-size: ${(props) => props.size}em;
`;

export const FsReg = styled.text`
    font-size: ${(props) => props.size}em;
`;

export const FsSmall = styled.text`
    font-size: .85em;
`;

export const StatusIndicator = styled.text`
    width: 10px;
    height: 10px;
    border-radius: 1em;
    position: absolute;
    transform: translateY(-110%) translateX(70%);
    animation: blink 2s infinite;
    background: ${colors.green}
`;
