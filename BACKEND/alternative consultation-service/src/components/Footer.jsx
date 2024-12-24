import React from "react";
import { FaGithub, FaLinkedin } from "react-icons/fa";
import { MdEmail } from "react-icons/md";

const Footer = () => {
  return (
    <div className="py-4">
      <div className="container mx-auto">
        <div className="text-center">
          <text className="text-sm semi-bold">
            &copy; {new Date().getFullYear()} <tex className="col-blue semi-bold">Flash Health</tex>. All rights reserved.
          </text>
        </div>
      </div>
    </div>
  );
};

export default Footer;
