import RoomInfo from "@/components/RoomInfo";
import Image from "next/image";
// import DateComponent from "@/components/DateComponent";
import AuthButton from "@/components/AuthButton";

export default function Home() {
  return (
    <main className="p">
      <nav>
        <div>
          <AuthButton />
        </div>
      </nav>
        <div className="meeting-config">
        <div className="meeting-join-container">
        <div style={{textAlign:('center')}}>
          <text className="font-medium semi-bold text-2xl mt-4 mb-5 lg:text-3xl">
            Video Consultation
          </text><br />
          <text className="font-light mb-10 mt-4">
            Enter a personal video room with your patient.
            <br />
          </text><br />
          <div style={{
            width:'100%',
            display:'flex',
            justifyContent:'center'
          }}>
          <RoomInfo />
          </div>
        </div>
      </div>
        </div>
    </main>
  );
}
