import { useState } from 'react';
import { StyleAtelierGallery } from '@/components/create/StyleAtelierGallery';
import type { CreativeCategorySlug } from '@/lib/creative-categories';
import type { VariantPreset } from '@/lib/creative-variants';
import type { SubStyle } from '@/lib/design-substyles';
import { STUDIO_TUNE_DEFAULT } from '@/lib/studio/studio-tune';
import type { StyleKit } from '@/lib/style-kits/types';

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
  const [studioTune, setStudioTune] = useState(STUDIO_TUNE_DEFAULT);

  return (
    <StyleAtelierGallery
      categorySlug={props.categorySlug}
      draftContext={{
        title: props.preview.title,
        subtitle: '',
        coverUri: props.preview.coverUri ?? null,
        organizer: '',
        categoryLabel: '',
      }}
      variants={props.variants}
      selected={props.selected}
      selectedSubStyleId={props.selectedSubStyleId}
      onSelectKit={(kit: StyleKit) => {
        props.onSelect(props.variants.find((v) => v.index === kit.index) ?? props.selected!);
        setStudioTune(STUDIO_TUNE_DEFAULT);
      }}
      studioTune={studioTune}
      onStudioTuneChange={(patch) => setStudioTune((prev) => ({ ...prev, ...patch }))}
      preview={props.preview}
    />
  );
}
