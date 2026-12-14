import { SuccessAlert } from "@/components/Alerts";
import { createGroupType } from "@/lib/apis/payments/client";
import { GroupType } from "@/lib/apis/payments/models";
import Head from "next/head";
import { PageHeader, PageMain } from "@/components/layout/PageHeader";
import { Container } from "@/components/layout/SideBar";
import { useApiRequest } from "@/lib/hooks/useApiRequest";
import GroupTypeFields from "@/components/groups/GroupTypeFields";

const defaultGroupType: GroupType = {
    id: 0,
    name: "",
    description: "",
};

const Create = () => {
    const { data, errors, isLoading, executeRequest } = useApiRequest(createGroupType);

    const onFormSubmit = async (e: React.SyntheticEvent<HTMLFormElement>) => {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);
        await executeRequest({
            id: 0,
            name: formData.get("name") as string,
            description: formData.get("description") as string,
        });
    }

    return (
        <>
            <Head>
                <title>Nou tipus de grup - {process.env.SCHOOL_NAME}</title>
                <meta name="viewport" content="width=device-width, initial-scale=1" />
                <link rel="icon" href="/favicon.ico" />
            </Head>
            <PageMain narrow>
                <PageHeader title="Nou tipus de grup" back={{ href: "/admin/group-types", text: "Tipus de grup" }} />
                <div className="card p-6 sm:p-8">
                    {
                        data ? <SuccessAlert text="Tipus de grup afegit correctament" /> :
                            <form action="#" method="post" onSubmit={onFormSubmit} autoComplete="off">
                                <GroupTypeFields
                                    errors={errors}
                                    groupType={defaultGroupType} />
                                {/* Errors generals (p. ex. sense permís o backend sense desplegar). */}
                                {errors?.get("") && <p className="mt-4 text-sm text-red-600">{errors.get("")!.join(" ")}</p>}
                                <div>
                                    <input
                                        disabled={isLoading}
                                        className="btn btn-primary mt-8 w-full"
                                        value="Afegir tipus"
                                        type="submit" />
                                </div>
                            </form>
                    }
                </div>
            </PageMain>
        </>
    )
}

export default function CreateGroupTypePage() {
    return (
        <Container>
            <Create />
        </Container>
    )
};
