import { getGroupTypesSelector } from "@/lib/apis/payments/client";
import { Group } from "@/lib/apis/payments/models";
import { useStartApiRequest } from "@/lib/hooks/useApiRequest";
import { displayKeyErrors } from "@/lib/utils";

interface GroupComponentProps {
    errors?: Map<string, string[]>
    group: Group
}

const
    GroupFields = ({ group, errors }: GroupComponentProps) => {
        const { data: groupTypes } = useStartApiRequest(getGroupTypesSelector);

        return (
            <div className="space-y-5">
                <div>
                    <label
                        className="form-label"
                        htmlFor="name">Nom</label>
                    <input
                        className="form-input"
                        id="name" name="name" defaultValue={group.name} />
                    {displayKeyErrors("name", errors)}
                </div>

                <div>
                    <label
                        className="form-label"
                        htmlFor="description">Descripció</label>
                    <input
                        className="form-input"
                        id="description" name="description" defaultValue={group.description} />
                    {displayKeyErrors("description", errors)}
                </div>

                <div>
                    <label
                        className="form-label"
                        htmlFor="groupTypeId">Tipus</label>
                    {/* El select és no controlat: es pinta quan ja hi ha les opcions perquè el defaultValue s'apliqui. */}
                    {groupTypes ?
                        <select
                            className="form-input"
                            id="groupTypeId" name="groupTypeId"
                            defaultValue={group.groupTypeId?.toString() ?? ""}>
                            <option value="">Sense tipus</option>
                            {groupTypes.options.map(x => <option key={x.key} value={x.key}>{x.value}</option>)}
                        </select> :
                        <select className="form-input" id="groupTypeId" disabled><option>Carregant...</option></select>}
                    {displayKeyErrors("groupTypeId", errors)}
                </div>
            </div>
        )
    }

export default GroupFields;