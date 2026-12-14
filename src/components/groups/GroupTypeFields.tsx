import { GroupType } from "@/lib/apis/payments/models";
import { displayKeyErrors } from "@/lib/utils";

interface GroupTypeFieldsProps {
    errors?: Map<string, string[]>
    groupType: GroupType
}

const GroupTypeFields = ({ groupType, errors }: GroupTypeFieldsProps) => {
    return (
        <div className="space-y-5">
            <div>
                <label
                    className="form-label"
                    htmlFor="name">Nom</label>
                <input
                    className="form-input"
                    id="name" name="name" maxLength={50} defaultValue={groupType.name} />
                {displayKeyErrors("name", errors)}
            </div>

            <div>
                <label
                    className="form-label"
                    htmlFor="description">Descripció</label>
                <input
                    className="form-input"
                    id="description" name="description" defaultValue={groupType.description} />
                {displayKeyErrors("description", errors)}
            </div>
        </div>
    )
}

export default GroupTypeFields;
