import { Code2, FileText, GraduationCap, Mail, Star, Trophy, User } from "lucide-react";
import AboutMe from "../../apps/About Andrew/AboutMe";
import Education from "../../apps/About Andrew/Education";
import Skills from "../../apps/About Andrew/Skills";
import Accomplishments from "../../apps/About Andrew/Accomplishments";
import resume from "../../../files/andrew_resume.pdf";
import { Group, NavStack, Row } from "../ui";

const doc = (content) => <div className="ph-doc">{content}</div>;

const aboutMe = { id: "About Me", content: doc(<AboutMe />) };

const sections = [
  { ...aboutMe, icon: User, color: "#007aff" },
  { id: "Education", icon: GraduationCap, color: "#34a853", content: doc(<Education />) },
  { id: "Skills", icon: Code2, color: "#5856d6", content: doc(<Skills />) },
  { id: "Accomplishments", icon: Trophy, color: "#e08600", content: doc(<Accomplishments />) },
];

const About = ({ onSwitchApp }) => (
  <NavStack
    title="About Andrew"
    initialPage={aboutMe}
    root={(openPage, currentId) => (
      <>
        <Group>
          {sections.map((section) => (
            <Row
              key={section.id}
              icon={section.icon}
              color={section.color}
              label={section.id}
              isActive={section.id === currentId}
              onClick={() => openPage(section)}
            />
          ))}
          {/* Phones can't show a PDF inside a page, so open it properly */}
          <Row icon={FileText} color="#d93a30" label="Resume" href={resume} />
        </Group>
        <Group>
          <Row
            icon={Mail}
            color="#1a8cff"
            label="Contact Me"
            onClick={() => onSwitchApp("Contact Me")}
          />
          <Row
            icon={Star}
            color="#6e40c9"
            label="Star This Project!"
            href="https://github.com/abauer361/mac-desktop-portfolio"
          />
        </Group>
      </>
    )}
  />
);

export default About;
