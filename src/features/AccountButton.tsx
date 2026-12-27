import { useRouter } from 'expo-router';
import { IconButton } from '@/ui/Button';
import { useLayout } from '@/ui/layout';
import { color } from '@/ui/theme';
import { useSaveState } from './Shell';

/** Opens account and settings. Hidden on large screens, where the side menu has the same link. */
export function AccountButton() {
  const router = useRouter();
  const { wide } = useLayout();
  const save = useSaveState();
  if (wide) return null;
  return (
    <IconButton
      icon={save.icon === 'device-mobile' || save.icon === 'cloud-check' ? 'user-circle' : save.icon}
      label={`Account and settings. ${save.text}`}
      onPress={() => router.navigate('/account')}
      bg={color.wash}
      iconSize={24}
      weight="duotone"
    />
  );
}
