import { SuccessAlert } from "@/components/Alerts";
import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { Container } from "@/components/layout/SideBar";
import Head from "next/head";
import { PageHeader, PageMain } from "@/components/layout/PageHeader";
import { useApiRequest } from "@/lib/hooks/useApiRequest";
import { getGroupTypeById, updateGroupType } from "@/lib/apis/payments/client";
import GroupTypeFields from "@/components/groups/GroupTypeFields";

const Update = () => {
    const router = useRouter()
    const { id } = router.query

    const [showUpdated, setShowUpdated] = useState(false);
    const { data: groupType, isLoading: isLoadingGroupType, executeRequest: getRequest } = useApiRequest(getGroupTypeById);
    const { errors: updateErrors, isLoading: isUpdateLoading, executeRequest: updateRequest } = useApiRequest(updateGroupType);

    useEffect(() => {
        if (!id) return;
        getRequest(parseInt(id as string))
    }, [id, getRequest]);

    const onFormSubmit = async (e: React.SyntheticEvent<HTMLFormElement>) => {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);
        const ok = await updateRequest({
            id: parseInt(id as string),
            name: formData.get("name") as string,
            description: formData.get("description") as string,
        });
        if (ok) {
            setShowUpdated(true);
            setTimeout(() => setShowUpdated(false), 1500);
        }
    }

    if (!groupType) return null;

    return (
        <>
            <Head>
                <title>Editar tipus de grup - {process.env.SCHOOL_NAME}</title>
                <meta name="viewport" content="width=device-width, initial-scale=1" />
                <link rel="icon" href="/favicon.ico" />
            </Head>
            <PageMain narrow>
                <PageHeader title="Editar tipus de grup" subtitle={groupType.name} back={{ href: "/admin/group-types", text: "Tipus de grup" }} />
                <div className="card p-6 sm:p-8">
                    {showUpdated ? <div className="mb-5"><SuccessAlert text="Tipus de grup actualitzat correctament" /></div> : null}
                    <form action="#" method="post" onSubmit={onFormSubmit} autoComplete="off">
                        <GroupTypeFields
                            errors={updateErrors}
                            groupType={groupType} />
                        {updateErrors?.get("") && <p className="mt-4 text-sm text-red-600">{updateErrors.get("")!.join(" ")}</p>}

                        <div>
                            <input
                                disabled={isUpdateLoading || isLoadingGroupType}
                                className="btn btn-primary mt-8 w-full"
                                value="Guardar canvis"
                                type="submit" />
                        </div>
                    </form>
                </div>
            </PageMain>
        </>
    )
}

export default function UpdateGroupTypePage() {
    return (
        <Container>
            <Update />
        </Container>
    )
};
