import DesktopTrash from "../../apps/Trash Can/Trash";
import { Screen } from "../ui";

const Trash = () => (
  <Screen title="Trash" isLarge className="ph-trash">
    <DesktopTrash />
  </Screen>
);

export default Trash;
