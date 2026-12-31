import { DollarSign, Mail, MessageCircle, Phone, Video } from "lucide-react";
import photo from "../../../images/phone/contact.webp";
import { Screen } from "../ui";

const actions = [
  { label: "message", icon: MessageCircle },
  { label: "call", icon: Phone },
  { label: "facetime", icon: Video },
  { label: "mail", icon: Mail, opensMail: true },
  { label: "pay", icon: DollarSign },
];

// The desktop card is made of pictures; this is the same card with a mail
// button and email that work. The rest is as made up as it is there.
const Contacts = ({ onSwitchApp }) => {
  const openMail = () => onSwitchApp("Contact Me");
  return (
    <Screen className="ph-contact">
      <img src={photo} alt="Illustration of Andrew" className="ph-contact-photo" />
      <h2>Andrew Bauer</h2>
      <div className="ph-contact-actions">
        {actions.map((action) => (
          <button
            key={action.label}
            type="button"
            disabled={!action.opensMail}
            onClick={openMail}
          >
            <action.icon aria-hidden="true" />
            {action.label}
          </button>
        ))}
      </div>
      <dl className="ph-card">
        <dt>mobile</dt>
        <dd>
          <button type="button" onClick={openMail}>(email) me-for-this</button>
        </dd>
        <dt>home</dt>
        <dd>(405) 555-0128</dd>
      </dl>
      <dl className="ph-card">
        <dt>email</dt>
        <dd>
          <button type="button" onClick={openMail}>andrewbauer361@gmail.com</button>
        </dd>
      </dl>
      <dl className="ph-card">
        <dt>home</dt>
        <dd>
          one apple park way,
          <br />
          cupertino, california
          <br />
          95015
        </dd>
      </dl>
    </Screen>
  );
};

export default Contacts;
