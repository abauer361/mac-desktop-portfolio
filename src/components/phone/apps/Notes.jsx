import Goals from "../../apps/Notes/Goals";
import Groceries from "../../apps/Notes/Groceries";
import HelloWorld from "../../apps/Notes/HelloWorld";
import ToDo from "../../apps/Notes/ToDo";
import WhyICode from "../../apps/Notes/WhyICode";
import WebsiteNotes from "../../apps/Notes/WebsiteNotes";
import { Group, NavStack, Row } from "../ui";

// Same notes and titles as the sidebar in apps/Notes/Notes.jsx. The desktop
// notes draw their own window toolbar, which .ph-note hides.
const notes = [
  { id: "Goals 2025 💪🏻💪🏻", Note: Goals },
  { id: "Groceries", Note: Groceries },
  { id: "Hello World", Note: HelloWorld },
  { id: "To Do", Note: ToDo },
  { id: "Why I Code", Note: WhyICode },
  { id: "Website Notes", Note: WebsiteNotes },
].map((note) => ({
  id: note.id,
  content: (
    <div className="ph-note">
      <note.Note />
    </div>
  ),
}));

const Notes = () => (
  <NavStack
    title="Notes"
    className="ph-notes"
    initialPage={notes[0]}
    root={(openPage, currentId) => (
      <Group>
        {notes.map((note) => (
          <Row
            key={note.id}
            label={note.id}
            isActive={note.id === currentId}
            onClick={() => openPage(note)}
          />
        ))}
      </Group>
    )}
  />
);

export default Notes;
