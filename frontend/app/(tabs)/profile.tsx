import DefaultLayout from "@/components/ui/DefaultLayout";
import GradientText from "@/components/ui/GradientText";
import {COLORS} from "@/constants/styles";

export default function TabTwoScreen() {
    return (
        <DefaultLayout>
            <GradientText colors={[COLORS.primary, COLORS.secondary]}>MiPerfil</GradientText>

        </DefaultLayout>
    );
}
