import { StyleAtelierGallery } from '@/components/create/StyleAtelierGallery';
import type { CreativeCategorySlug } from '@/lib/creative-categories';
import type { VariantPreset } from '@/lib/creative-variants';
import type { SubStyle } from '@/lib/design-substyles';

type PreviewProps = {
  title: string;
  dateLabel?: string;
  location?: string;
  locationAddress?: string;
  lat?: number | null;
  lng?: number | null;
  mapsUrl?: string;
  coverUri?: string | null;
  roleLabel?: string;
  roleCode?: string;
};

type Props = {
  categorySlug: CreativeCategorySlug;
  variants: VariantPreset[];
  selected: VariantPreset | null;
  selectedSubStyleId: string;
  onSelect: (v: VariantPreset) => void;
  onSelectSubStyle: (sub: SubStyle) => void;
  preview: PreviewProps;
};

/** Wrapper compat — délègue à StyleAtelierGallery */
export function StyleVariantPicker(props: Props) {
  return (
    <StyleAtelierGallery
      {...props}
      draftContext={{
        title: props.preview.title,
        subtitle: '',
        coverUri: props.preview.coverUri ?? null,
        organizer: '',
        categoryLabel: '',
      }}
    />
  );
}
