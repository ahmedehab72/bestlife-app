import * as ImagePicker from "expo-image-picker";
import { Directory, File, Paths } from "expo-file-system";
import { useRouter } from "expo-router";
import { Camera, ImagePlus, Trash2 } from "lucide-react-native";
import { useState } from "react";
import { Pressable, View } from "react-native";

import { Button, Header, Icon, Input, Screen, Text, useToast } from "@/components/ui";
import { CheckinPhoto } from "@/features/progress/checkin-photo";
import { haptics } from "@/lib/haptics";
import { toDateKey, uid } from "@/lib/date";
import { kgToUnit, unitToKg } from "@/lib/units";
import { usePrefs } from "@/store/prefs";
import { useProgress } from "@/store/progress";
import { useUnits } from "@/store/settings";
import { useUser } from "@/store/user";

/** Copies the picked photo out of the temporary cache so it survives app restarts. */
function keepPhoto(uri: string): string {
  try {
    const dir = new Directory(Paths.document, "progress");
    if (!dir.exists) dir.create({ intermediates: true });
    const dest = new File(dir, `${uid()}.jpg`);
    new File(uri).copy(dest);
    return dest.uri;
  } catch {
    return uri;
  }
}

/** New check-in: a photo and/or today's weight, plus a note. */
export default function AddCheckin() {
  const router = useRouter();
  const toast = useToast();
  const user = useUser((s) => s.user);
  const { weightUnit } = useUnits();
  const [photo, setPhoto] = useState<string | undefined>();
  const [text, setText] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  const entered = parseFloat(text);
  const kg = Number.isFinite(entered) ? Math.round(unitToKg(entered, weightUnit) * 10) / 10 : undefined;
  const weightOk = text === "" || (kg !== undefined && kg >= 20 && kg <= 400);
  const canSave = weightOk && (photo !== undefined || kg !== undefined);

  const pick = async (fromCamera: boolean) => {
    haptics.tap();
    const perm = fromCamera ? await ImagePicker.requestCameraPermissionsAsync() : await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      toast.show({ message: fromCamera ? "Allow camera access to take a photo" : "Allow photo access to choose a picture" });
      return;
    }
    const options: ImagePicker.ImagePickerOptions = { mediaTypes: ["images"], quality: 0.7, allowsEditing: true, aspect: [3, 4] };
    const res = fromCamera ? await ImagePicker.launchCameraAsync(options) : await ImagePicker.launchImageLibraryAsync(options);
    if (!res.canceled && res.assets[0]) setPhoto(res.assets[0].uri);
  };

  const save = () => {
    setBusy(true);
    const stored = photo ? keepPhoto(photo) : undefined;
    useProgress.getState().addCheckin({ date: toDateKey(), ...(kg !== undefined ? { kg } : {}), ...(stored ? { photoUri: stored } : {}), note: note.trim() });
    if (kg !== undefined) {
      usePrefs.getState().logWeight(kg);
      useUser.getState().updateUser({ weightKg: kg });
    }
    haptics.success();
    toast.show({ message: "Check-in saved" });
    router.back();
  };

  return (
    <Screen
      className="gap-5"
      footer={<Button label="Save check-in" block loading={busy} disabled={!canSave} onPress={save} />}
    >
      <Header title="New check-in" />

      <View className="items-center gap-3">
        {photo ? (
          <View>
            <CheckinPhoto checkin={{ id: "preview", date: "", note: "", photoUri: photo }} className="h-[280px] w-[210px] rounded-[28px]" />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Remove photo"
              onPress={() => setPhoto(undefined)}
              className="absolute right-2 top-2 size-9 items-center justify-center rounded-full bg-surface/90"
            >
              <Icon icon={Trash2} size={18} />
            </Pressable>
          </View>
        ) : (
          <View className="h-[220px] w-full items-center justify-center gap-2 rounded-[28px] border border-dashed border-line bg-surface">
            <Icon icon={Camera} size={32} color="muted" />
            <Text tone="muted">Add a photo to see your change</Text>
          </View>
        )}
        <View className="w-full flex-row gap-3">
          <Button label="Camera" icon={Camera} variant="secondary" size="md" className="flex-1" onPress={() => void pick(true)} />
          <Button label="Gallery" icon={ImagePlus} variant="secondary" size="md" className="flex-1" onPress={() => void pick(false)} />
        </View>
      </View>

      <Input
        label={`Weight today (${weightUnit})`}
        placeholder={String(kgToUnit(user?.weightKg ?? 70, weightUnit))}
        keyboardType="decimal-pad"
        value={text}
        error={weightOk ? undefined : "Enter a realistic weight"}
        onChangeText={(t) => setText(t.replace(/[^0-9.]/g, "").slice(0, 6))}
      />
      <Input label="Note (optional)" placeholder="How do you feel?" value={note} onChangeText={(t) => setNote(t.slice(0, 500))} multiline />
    </Screen>
  );
}
