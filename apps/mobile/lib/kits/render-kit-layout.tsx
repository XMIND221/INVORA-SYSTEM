import type { ReactElement } from 'react';
import { Text, View } from 'react-native';
import type { InvoraKitProps } from './meta';
import type { StudioTune } from '@/lib/studio/studio-tune';
import { STUDIO_TUNE_DEFAULT } from '@/lib/studio/studio-tune';
import {
  ArchPhotoFrame,
  BottomGradientOverlay,
  CoupleTitle,
  CoverImage,
  DoubleFrame,
  EyebrowText,
  FooterBlock,
  KitRoot,
  KenteHorizontalBands,
  KenteVerticalBands,
  LinearGradient,
  OvalPhotoFrame,
  SERIF,
  SANS,
  SANS_MEDIUM,
  formatEyebrow,
  parseCoupleTitle,
} from './kit-primitives';
import {
  ANNIV_CEREMONIE_TEMPLATE_ALIASES,
  renderAnnivCeremonieLayout,
} from './render-anniv-ceremonie-layout';
import {
  CONF_SEM_TEMPLATE_ALIASES,
  renderConferenceSeminaireLayout,
} from './render-conference-seminaire-layout';
import {
  CULTURE_SPORT_TEMPLATE_ALIASES,
  renderCultureSportLayout,
} from './render-culture-sport-layout';
import {
  FESTIVAL_SPECTACLE_TEMPLATE_ALIASES,
  renderFestivalSpectacleLayout,
} from './render-festival-spectacle-layout';
import { renderEntrepriseFoireLayout } from './render-entreprise-foire-layout';
import { layoutPaletteRoles } from '@/lib/studio/palette-contrast';

const BASE_WIDTH = 1080;

function expectedHeightForTemplate(templateId: string): number {
  switch (templateId) {
    case 'parchment-oval-heritage':
    case 'botanical-canopy-arch':
    case 'crystal-frame-luminous':
    case 'palm-oval-arch':
    case 'polaroid-pastel-tilt':
    case 'kente-rect-frame':
    case 'medallion-parents-serif':
      return 1440;
    case 'digital-pass-medallion':
    case 'family-pass-medallion':
    case 'anniv-surprise-classified-medallion':
    case 'ceremonie-communaute-program-pass':
      return 650;
    case 'anniv-ticket-strip-stub':
    case 'ticket-strip-stub':
    case 'conf-badge-acces-strip':
    case 'sem-billet-session-strip':
      return 500;
    case 'conf-speaker-card-pass':
    case 'sem-workshop-focus-modules':
      return 650;
    case 'conf-agenda-minimal-grid':
    case 'conf-innovation-lab-grid':
    case 'conf-summit-corporate-logozone':
    case 'conf-panel-medallions':
    case 'sem-exec-board-table':
    case 'sem-parcours-learning-timeline':
    case 'sem-strategy-offsite-vertical':
    case 'sem-semaine-intensive-calendar':
      return 1440;
    case 'anniv-garden-oval-botanical':
    case 'garden-oval-botanical':
    case 'anniv-polaroid-stack-tilted':
    case 'polaroid-stack-tilted':
    case 'ceremonie-kente-bands-frame':
    case 'afro-kente-bands':
    case 'ceremonie-parchemin-seal':
    case 'parchemin-scroll-enluminure':
    case 'ceremonie-veillee-lantern-overlay':
    case 'veillee-lantern-spine':
    case 'ceremonie-mihrab-hairline-rect':
    case 'sanctuaire-octogone-hairline':
    case 'voute-triptyque-pierre':
    case 'meditation-passport-stamp':
    case 'zellige-frame-overlay':
    case 'triptych-warm-bands':
    case 'cinema-top-serif-band':
    case 'editorial-oval-ornament':
      return 1440;
    case 'postcard-archive':
    case 'magazine-split-55':
      return 650;
    case 'octagon-punk-typo':
    case 'diptych-vs-diamond':
    case 'arch-marathon-clock':
    case 'fullbleed-diagonal-slash':
    case 'affiche-sunset':
    case 'collage-artists-affiche':
    case 'editorial-edition':
    case 'affiche-art-deco':
    case 'affiche-tournee':
    case 'rideau-rouge-affiche':
    case 'spotlight-circle':
      return 1920;
    case 'split-acte-i':
    case 'invitation-premiere':
      return 1440;
    case 'pass-maillon':
    case 'billet-premium':
      return 650;
    default:
      return 1920;
  }
}

function alpha(hex: string, opacity: string): string {
  return `${hex}${opacity}`;
}

export function renderKitLayout(
  templateId: string,
  props: InvoraKitProps,
  width: number,
  height: number,
  tune: StudioTune = STUDIO_TUNE_DEFAULT,
): ReactElement | null {
  const entrepriseFoire = renderEntrepriseFoireLayout(templateId, props, width, height, tune);
  if (entrepriseFoire) return entrepriseFoire;

  const resolvedId =
    CONF_SEM_TEMPLATE_ALIASES[templateId] ??
    ANNIV_CEREMONIE_TEMPLATE_ALIASES[templateId] ??
    CULTURE_SPORT_TEMPLATE_ALIASES[templateId] ??
    FESTIVAL_SPECTACLE_TEMPLATE_ALIASES[templateId] ??
    templateId;
  const baseH = expectedHeightForTemplate(resolvedId);
  const sx = width / BASE_WIDTH;
  const sy = height / baseH;
  const px = (n: number) => n * sx;
  const py = (n: number) => n * sy;
  const ts = (n: number) => py(n) * tune.textScale;
  const ms = (n: number) => py(n) * tune.metaScale;

  const eyebrow = formatEyebrow(props.dateLabel, props.location);
  const names = parseCoupleTitle(props.title);
  const { on, acc, meta, title: titleColor, onPrimary, onAccent, onInk } = layoutPaletteRoles(props.palette);

  switch (resolvedId) {
    case 'voute-arch-double-frame':
      return (
        <KitRoot width={width} height={height} palette={props.palette} tune={tune} sx={sx} sy={sy}>
          <DoubleFrame palette={props.palette} outerInset={px(60)} innerInset={px(80)} />
          <EyebrowText
            value={eyebrow}
            color={props.palette.primary}
            top={py(130)}
            size={22}
            tracking={px(8)}
          />
          <ArchPhotoFrame
            uri={props.coverUri}
            top={py(220)}
            left={px(180)}
            width={px(720)}
            height={py(1000)}
            ringColor={props.palette.primary}
          />
          <Text
            style={{
              position: 'absolute',
              top: py(1280),
              left: 0,
              right: 0,
              textAlign: 'center',
              fontFamily: SERIF,
              color: props.palette.primary,
              fontSize: ms(28),
              opacity: 0.85,
            }}
          >
            ✦ ❖ ✦
          </Text>
          <CoupleTitle
            title={props.title}
            color={titleColor}
            accentColor={props.palette.primary}
            top={py(1330)}
            fontSize={116}
            ampFontSize={74}
          />
          <Text
            style={{
              position: 'absolute',
              bottom: py(280),
              left: 0,
              right: 0,
              textAlign: 'center',
              color: props.palette.text,
              fontFamily: SERIF,
              fontSize: ms(34),
            }}
          >
            {props.subtitle}
          </Text>
          <FooterBlock
            palette={props.palette}
            locationAddress={props.locationAddress}
            organizer={props.organizer}
            bottom={py(120)}
          />
        </KitRoot>
      );

    case 'parchment-oval-heritage':
      return (
        <KitRoot width={width} height={height} palette={props.palette} tune={tune} sx={sx} sy={sy}>
          <LinearGradient
            colors={['transparent', alpha(props.palette.accent, '55')]}
            style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
          />
          <Text
            style={{
              position: 'absolute',
              top: py(84),
              left: 0,
              right: 0,
              textAlign: 'center',
              fontFamily: SANS_MEDIUM,
              fontSize: ms(17),
              letterSpacing: px(10),
              color: props.palette.primary,
            }}
          >
            ❦ HÉRITAGE ❦
          </Text>
          <OvalPhotoFrame
            uri={props.coverUri}
            top={py(160)}
            left={px(290)}
            width={px(500)}
            height={py(620)}
            ringColor={props.palette.primary}
          />
          <Text
            style={{
              position: 'absolute',
              top: py(830),
              left: px(80),
              right: px(80),
              textAlign: 'center',
              fontFamily: SERIF,
              fontSize: ts(84),
              lineHeight: ts(94),
              color: titleColor,
            }}
          >
            {names.length === 2 ? `${names[0]} et ${names[1]}` : props.title}
          </Text>
          <View
            style={{
              position: 'absolute',
              top: py(970),
              left: px(240),
              right: px(240),
              height: 1,
              backgroundColor: props.palette.primary,
              opacity: 0.45,
            }}
          />
          <Text
            style={{
              position: 'absolute',
              top: py(1004),
              left: 0,
              right: 0,
              textAlign: 'center',
              fontFamily: SERIF,
              fontSize: ms(30),
              color: props.palette.text,
            }}
          >
            {props.subtitle}
          </Text>
          <EyebrowText
            value={formatEyebrow(props.dateLabel, props.location, '|')}
            color={props.palette.primary}
            top={py(1100)}
            size={22}
            tracking={px(6)}
          />
          <FooterBlock
            palette={props.palette}
            locationAddress={props.locationAddress}
            organizer={props.organizer}
            bottom={py(60)}
          />
        </KitRoot>
      );

    case 'magazine-split-55':
      return (
        <KitRoot width={width} height={height} palette={props.palette} tune={tune} sx={sx} sy={sy}>
          <View style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: px(594) }}>
            <CoverImage uri={props.coverUri} />
            <Text
              style={{
                position: 'absolute',
                top: py(60),
                left: px(60),
                color: onInk,
                fontFamily: SANS_MEDIUM,
                fontSize: ms(15),
                letterSpacing: px(4),
              }}
            >
              N°01 - UNION
            </Text>
          </View>
          <View style={{ position: 'absolute', left: px(594), right: 0, top: 0, bottom: 0, paddingHorizontal: px(60), paddingTop: py(80) }}>
            <Text style={{ color: props.palette.accent, fontFamily: SANS_MEDIUM, letterSpacing: px(6), fontSize: ms(14) }}>SERMENT</Text>
            <View style={{ marginTop: py(24), width: px(60), height: 2, backgroundColor: props.palette.accent }} />
            <CoupleTitle
              title={props.title}
              color={titleColor}
              accentColor={props.palette.accent}
              top={py(170)}
              left={0}
              right={0}
              align="left"
              fontSize={102}
              ampFontSize={68}
            />
            <Text
              style={{
                position: 'absolute',
                top: py(840),
                left: 0,
                right: 0,
                color: props.palette.text,
                fontFamily: SERIF,
                fontSize: ms(30),
              }}
            >
              " {props.subtitle} "
            </Text>
            <View style={{ position: 'absolute', left: 0, right: 0, bottom: py(80) }}>
              <View style={{ height: 1, backgroundColor: props.palette.text, opacity: 0.3 }} />
              <Text style={{ marginTop: py(20), color: props.palette.accent, fontFamily: SANS_MEDIUM, fontSize: ms(18), letterSpacing: px(4) }}>
                {eyebrow}
              </Text>
              <Text style={{ marginTop: py(12), color: props.palette.text, fontFamily: SANS, fontSize: ms(18) }}>
                {props.locationAddress}
              </Text>
              <Text style={{ marginTop: py(22), color: props.palette.text, opacity: 0.7, fontFamily: SANS_MEDIUM, fontSize: ms(13), letterSpacing: px(5) }}>
                {props.organizer.toUpperCase()}
              </Text>
            </View>
          </View>
        </KitRoot>
      );

    case 'botanical-canopy-arch':
      return (
        <KitRoot width={width} height={height} palette={props.palette} tune={tune} sx={sx} sy={sy}>
          {Array.from({ length: 32 }).map((_, i) => (
            <View
              key={`leaf-${i}`}
              style={{
                position: 'absolute',
                top: py(80 + (i % 10) * 28),
                left: px(60 + (i * 31) % 930),
                width: px(52),
                height: py(24),
                borderRadius: 999,
                backgroundColor: alpha(props.palette.primary, '66'),
                transform: [{ rotate: `${(i * 17) % 160}deg` }],
              }}
            />
          ))}
          <ArchPhotoFrame
            uri={props.coverUri}
            top={py(140)}
            left={px(140)}
            width={px(800)}
            height={py(1160)}
            ringColor={props.palette.accent}
          />
          <BottomGradientOverlay height={py(380)} colorBottom={alpha(props.palette.primary, 'EE')} />
          <Text
            style={{
              position: 'absolute',
              bottom: py(170),
              left: px(80),
              right: px(80),
              textAlign: 'center',
              color: onInk,
              fontFamily: SERIF,
              fontSize: ts(80),
            }}
          >
            {names.length === 2 ? `${names[0]} & ${names[1]}` : props.title}
          </Text>
          <Text
            style={{
              position: 'absolute',
              bottom: py(128),
              left: 0,
              right: 0,
              textAlign: 'center',
              color: onInk,
              opacity: 0.95,
              fontFamily: SERIF,
              fontSize: ms(22),
            }}
          >
            {props.subtitle}
          </Text>
          <Text
            style={{
              position: 'absolute',
              bottom: py(46),
              left: 0,
              right: 0,
              textAlign: 'center',
              color: acc('ink'),
              fontFamily: SANS_MEDIUM,
              fontSize: ms(17),
              letterSpacing: px(2),
            }}
          >
            {eyebrow} · {props.locationAddress} · {props.organizer.toUpperCase()}
          </Text>
        </KitRoot>
      );

    case 'full-bleed-bottom-overlay':
      return (
        <KitRoot width={width} height={height} palette={props.palette} tune={tune} sx={sx} sy={sy}>
          <CoverImage
            uri={props.coverUri}
            style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
          />
          <LinearGradient
            colors={['rgba(0,0,0,0.2)', 'transparent', 'transparent', 'rgba(0,0,0,0.95)']}
            style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
          />
          <Text
            style={{
              position: 'absolute',
              top: py(80),
              left: 0,
              right: 0,
              textAlign: 'center',
              color: props.palette.accent,
              fontFamily: SANS_MEDIUM,
              letterSpacing: px(10),
              fontSize: ms(19),
            }}
          >
            ✦ MINUIT SOUVERAIN ✦
          </Text>
          <View style={{ position: 'absolute', left: px(80), right: px(80), bottom: py(90) }}>
            <View style={{ width: px(80), height: 2, backgroundColor: props.palette.accent, marginBottom: py(32) }} />
            <CoupleTitle
              title={props.title}
              color={props.palette.text}
              accentColor={props.palette.accent}
              fontSize={122}
              ampFontSize={78}
              align="left"
            />
            <Text style={{ marginTop: py(260), color: props.palette.text, fontFamily: SERIF, fontSize: ms(30) }}>
              {props.subtitle}
            </Text>
            <View style={{ marginTop: py(26), flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={{ color: props.palette.accent, fontFamily: SANS_MEDIUM, fontSize: ms(18), letterSpacing: px(4) }}>{eyebrow}</Text>
              <Text style={{ color: props.palette.accent, fontFamily: SANS_MEDIUM, fontSize: ms(18), letterSpacing: px(4) }}>
                {props.organizer.toUpperCase()}
              </Text>
            </View>
            <Text style={{ marginTop: py(10), color: props.palette.text, opacity: 0.85, fontFamily: SANS, fontSize: ms(17) }}>
              {props.locationAddress}
            </Text>
          </View>
        </KitRoot>
      );

    case 'kente-bands-frame':
      return (
        <KitRoot width={width} height={height} palette={props.palette} tune={tune} sx={sx} sy={sy}>
          <KenteVerticalBands left={0} width={px(110)} primary={props.palette.primary} accent={props.palette.accent} dividerColor={props.palette.surface} />
          <KenteVerticalBands right={0} width={px(110)} primary={props.palette.accent} accent={props.palette.primary} dividerColor={props.palette.surface} />
          <View
            style={{
              position: 'absolute',
              top: py(220),
              left: px(170),
              right: px(170),
              height: py(1100),
              borderWidth: 8 * sx,
              borderColor: props.palette.primary,
              overflow: 'hidden',
            }}
          >
            <CoverImage uri={props.coverUri} />
          </View>
          <EyebrowText value="✦ COURONNEMENT ✦" color={props.palette.primary} top={py(104)} size={21} tracking={px(8)} />
          <Text
            style={{
              position: 'absolute',
              bottom: py(378),
              left: px(60),
              right: px(60),
              textAlign: 'center',
              fontFamily: SERIF,
              fontSize: ts(102),
              color: titleColor,
            }}
          >
            {names.length === 2 ? `${names[0]} & ${names[1]}` : props.title}
          </Text>
          <Text style={{ position: 'absolute', bottom: py(292), left: 0, right: 0, textAlign: 'center', fontFamily: SERIF, fontSize: ms(28), color: props.palette.text }}>
            {props.subtitle}
          </Text>
          <EyebrowText value={eyebrow} color={props.palette.primary} bottom={py(198)} size={19} tracking={px(6)} />
          <FooterBlock palette={props.palette} locationAddress={props.locationAddress} organizer={props.organizer} bottom={py(86)} />
        </KitRoot>
      );

    case 'story-fullbleed-gradient':
      return (
        <KitRoot width={width} height={height} palette={props.palette} tune={tune} sx={sx} sy={sy}>
          <CoverImage
            uri={props.coverUri}
            style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
          />
          <BottomGradientOverlay height={py(900)} colorBottom={alpha(props.palette.accent, 'EE')} />
          <View style={{ position: 'absolute', top: py(90), left: px(90), borderWidth: 1, borderColor: '#FFFFFFAA', paddingHorizontal: px(18), paddingVertical: py(10) }}>
            <Text style={{ color: onInk, fontFamily: SANS, fontSize: ms(13), letterSpacing: px(5) }}>
              STORY · {props.location.toUpperCase()}
            </Text>
          </View>
          <View style={{ position: 'absolute', bottom: py(120), left: px(80), right: px(80), alignItems: 'center' }}>
            <Text style={{ color: onInk, fontFamily: SERIF, fontSize: ms(28) }}>{props.subtitle}</Text>
            <Text style={{ marginTop: py(18), color: onInk, fontFamily: SERIF, fontSize: ts(134), textAlign: 'center', lineHeight: ts(128) }}>
              {names.length === 2 ? `${names[0]}\n&\n${names[1]}` : props.title}
            </Text>
            <View style={{ marginTop: py(20), width: px(100), height: 1, backgroundColor: onInk, opacity: 0.7 }} />
            <Text style={{ marginTop: py(18), color: onInk, fontFamily: SANS_MEDIUM, fontSize: ms(20), letterSpacing: px(6) }}>{eyebrow}</Text>
            <Text style={{ marginTop: py(12), color: onInk, opacity: 0.9, fontFamily: SANS, fontSize: ms(16) }}>{props.locationAddress}</Text>
            <Text style={{ marginTop: py(20), color: onInk, opacity: 0.85, fontFamily: SANS_MEDIUM, fontSize: ms(13), letterSpacing: px(7) }}>
              {props.organizer.toUpperCase()}
            </Text>
          </View>
        </KitRoot>
      );

    case 'crystal-frame-luminous':
      return (
        <KitRoot width={width} height={height} palette={props.palette} tune={tune} sx={sx} sy={sy}>
          <LinearGradient
            colors={[props.palette.surface, alpha(props.palette.primary, '33')]}
            style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
          />
          <View style={{ position: 'absolute', top: py(-200), left: px(-200), width: px(600), height: py(600), borderRadius: 999, backgroundColor: alpha(props.palette.accent, '66') }} />
          <View style={{ position: 'absolute', bottom: py(-220), right: px(-200), width: px(600), height: py(600), borderRadius: 999, backgroundColor: alpha(props.palette.primary, '88') }} />
          <View
            style={{
              position: 'absolute',
              top: py(140),
              left: px(240),
              width: px(600),
              height: py(780),
              overflow: 'hidden',
              borderRadius: px(36),
              borderWidth: 2,
              borderColor: props.palette.accent,
            }}
          >
            <CoverImage uri={props.coverUri} />
          </View>
          <View
            style={{
              position: 'absolute',
              top: py(130),
              left: px(230),
              width: px(620),
              height: py(800),
              borderRadius: px(42),
              borderWidth: 1,
              borderColor: props.palette.accent,
              opacity: 0.8,
            }}
          />
          <EyebrowText value="CRISTAL DE RÉCEPTION" color={props.palette.accent} top={py(70)} size={17} tracking={px(10)} />
          <Text style={{ position: 'absolute', top: py(960), left: px(70), right: px(70), textAlign: 'center', fontFamily: SERIF, fontSize: ts(82), color: titleColor }}>
            {names.length === 2 ? `${names[0]} & ${names[1]}` : props.title}
          </Text>
          <Text style={{ position: 'absolute', top: py(1058), left: 0, right: 0, textAlign: 'center', fontFamily: SERIF, fontSize: ms(24), color: props.palette.text }}>
            {props.subtitle}
          </Text>
          <EyebrowText value={eyebrow} color={props.palette.accent} bottom={py(108)} size={17} tracking={px(5)} />
          <Text style={{ position: 'absolute', bottom: py(66), left: 0, right: 0, textAlign: 'center', fontFamily: SANS, fontSize: ms(15), color: props.palette.text }}>
            {props.locationAddress} - {props.organizer}
          </Text>
        </KitRoot>
      );

    case 'digital-pass-medallion':
      return (
        <KitRoot width={width} height={height} palette={props.palette} tune={tune} sx={sx} sy={sy}>
          <View style={{ position: 'absolute', top: 0, left: 0, bottom: 0, width: px(380), backgroundColor: props.palette.accent, alignItems: 'center', justifyContent: 'center' }}>
            <OvalPhotoFrame uri={props.coverUri} top={py(185)} left={px(50)} width={px(280)} height={py(280)} ringColor={props.palette.surface} />
            <Text style={{ position: 'absolute', bottom: py(30), left: 0, right: 0, textAlign: 'center', color: onAccent, fontFamily: SANS_MEDIUM, fontSize: ms(12), letterSpacing: px(6) }}>
              PASS D'UNION
            </Text>
          </View>
          <View style={{ position: 'absolute', left: px(380), right: 0, top: 0, bottom: 0, paddingHorizontal: px(50), paddingVertical: py(40) }}>
            <View style={{ position: 'absolute', top: py(20), bottom: py(20), left: 0, width: 2, borderLeftWidth: 2, borderStyle: 'dashed', borderColor: props.palette.primary }} />
            <Text style={{ color: props.palette.primary, fontFamily: SANS_MEDIUM, fontSize: ms(12), letterSpacing: px(8) }}>COUCHER D'UNION</Text>
            <Text style={{ marginTop: py(14), color: titleColor, fontFamily: SERIF, fontSize: ts(54) }}>
              {names.length === 2 ? `${names[0]} & ${names[1]}` : props.title}
            </Text>
            <Text style={{ marginTop: py(10), color: props.palette.text, fontFamily: SERIF, fontSize: ms(20) }}>{props.subtitle}</Text>
            <View style={{ marginTop: py(26), flexDirection: 'row', columnGap: px(42) }}>
              <View>
                <Text style={{ color: props.palette.primary, fontFamily: SANS_MEDIUM, fontSize: ms(10), letterSpacing: px(4) }}>DATE</Text>
                <Text style={{ marginTop: py(4), color: props.palette.text, fontFamily: SANS, fontSize: ms(17) }}>{props.dateLabel}</Text>
              </View>
              <View>
                <Text style={{ color: props.palette.primary, fontFamily: SANS_MEDIUM, fontSize: ms(10), letterSpacing: px(4) }}>LIEU</Text>
                <Text style={{ marginTop: py(4), color: props.palette.text, fontFamily: SANS, fontSize: ms(17) }}>{props.location}</Text>
              </View>
            </View>
            <Text style={{ marginTop: py(14), color: props.palette.text, opacity: 0.85, fontFamily: SANS, fontSize: ms(13) }}>{props.locationAddress}</Text>
            <Text style={{ position: 'absolute', bottom: py(32), right: px(50), color: props.palette.primary, fontFamily: SANS_MEDIUM, fontSize: ms(11), letterSpacing: px(5) }}>
              {props.organizer.toUpperCase()}
            </Text>
          </View>
        </KitRoot>
      );

    case 'cinema-poster-credits':
      return (
        <KitRoot width={width} height={height} palette={props.palette} tune={tune} sx={sx} sy={sy}>
          <View style={{ position: 'absolute', top: 0, left: 0, right: 0, height: py(1440) }}>
            <CoverImage uri={props.coverUri} />
            <LinearGradient
              colors={['rgba(0,0,0,0.5)', 'transparent', alpha(props.palette.surface, 'FF')]}
              style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
            />
            <Text style={{ position: 'absolute', top: py(60), left: px(60), color: props.palette.text, fontFamily: SANS_MEDIUM, fontSize: ms(13), letterSpacing: px(5) }}>
              UNE PRODUCTION - {props.organizer.toUpperCase()}
            </Text>
          </View>
          <Text style={{ position: 'absolute', top: py(1080), left: px(50), right: px(50), textAlign: 'center', color: props.palette.text, fontFamily: SERIF, fontSize: ts(170), lineHeight: ts(156) }}>
            {names.length === 2 ? `${names[0].toUpperCase()}\n&\n${names[1].toUpperCase()}` : props.title.toUpperCase()}
          </Text>
          <View style={{ position: 'absolute', bottom: 0, left: 0, right: 0, borderTopWidth: 2, borderTopColor: props.palette.accent, paddingHorizontal: px(80), paddingTop: py(40), paddingBottom: py(80) }}>
            <Text style={{ textAlign: 'center', color: props.palette.accent, fontFamily: SANS_MEDIUM, fontSize: ms(16), letterSpacing: px(8) }}>
              " {props.subtitle.toUpperCase()} "
            </Text>
            <View style={{ marginTop: py(26), flexDirection: 'row', justifyContent: 'space-between' }}>
              <View>
                <Text style={{ color: props.palette.accent, fontFamily: SANS_MEDIUM, fontSize: ms(10), letterSpacing: px(4) }}>DIRECTED BY</Text>
                <Text style={{ marginTop: py(4), color: props.palette.text, fontFamily: SANS, fontSize: ms(13) }}>{props.organizer.toUpperCase()}</Text>
              </View>
              <View style={{ alignItems: 'center' }}>
                <Text style={{ color: props.palette.accent, fontFamily: SANS_MEDIUM, fontSize: ms(10), letterSpacing: px(4) }}>DATE</Text>
                <Text style={{ marginTop: py(4), color: props.palette.text, fontFamily: SANS, fontSize: ms(13) }}>{props.dateLabel}</Text>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={{ color: props.palette.accent, fontFamily: SANS_MEDIUM, fontSize: ms(10), letterSpacing: px(4) }}>LIEU</Text>
                <Text style={{ marginTop: py(4), color: props.palette.text, fontFamily: SANS, fontSize: ms(13) }}>
                  {props.location} - {props.locationAddress}
                </Text>
              </View>
            </View>
          </View>
        </KitRoot>
      );

    case 'halo-circle-ivory':
      return (
        <KitRoot width={width} height={height} palette={props.palette} tune={tune} sx={sx} sy={sy}>
          <View style={{ position: 'absolute', top: py(200), left: px(90), width: px(900), height: py(900), borderRadius: 999, backgroundColor: alpha(props.palette.accent, '88') }} />
          {Array.from({ length: 24 }).map((_, i) => (
            <View
              key={`ray-${i}`}
              style={{
                position: 'absolute',
                top: py(650),
                left: px(540),
                width: 1,
                height: py(440),
                backgroundColor: alpha(props.palette.primary, '66'),
                transform: [{ rotate: `${i * 15}deg` }, { translateY: -py(220) }],
              }}
            />
          ))}
          <OvalPhotoFrame uri={props.coverUri} top={py(360)} left={px(240)} width={px(600)} height={py(600)} ringColor={props.palette.primary} />
          <EyebrowText value="✦ BÉNI SOIT-IL ✦" color={props.palette.primary} top={py(150)} size={20} tracking={px(8)} />
          <Text style={{ position: 'absolute', top: py(1080), left: px(80), right: px(80), textAlign: 'center', color: titleColor, fontFamily: SERIF, fontSize: ts(94), lineHeight: ts(100) }}>
            {props.title}
          </Text>
          <Text style={{ position: 'absolute', top: py(1290), left: 0, right: 0, textAlign: 'center', color: props.palette.text, fontFamily: SERIF, fontSize: ms(30) }}>
            {props.subtitle}
          </Text>
          <View style={{ position: 'absolute', top: py(1430), left: px(240), right: px(240), height: 1, backgroundColor: props.palette.primary, opacity: 0.4 }} />
          <EyebrowText value={eyebrow} color={props.palette.primary} top={py(1470)} size={20} tracking={px(8)} />
          <FooterBlock palette={props.palette} locationAddress={props.locationAddress} organizer={props.organizer} bottom={py(110)} />
        </KitRoot>
      );

    case 'palm-oval-arch':
      return (
        <KitRoot width={width} height={height} palette={props.palette} tune={tune} sx={sx} sy={sy}>
          {Array.from({ length: 14 }).map((_, i) => (
            <View
              key={`palm-l-${i}`}
              style={{
                position: 'absolute',
                top: py(520 - i * 34),
                left: px(30 + i * 6),
                width: px(220),
                height: py(26),
                borderRadius: 999,
                backgroundColor: alpha(props.palette.primary, '77'),
                transform: [{ rotate: `${30 - i * 5}deg` }],
              }}
            />
          ))}
          {Array.from({ length: 14 }).map((_, i) => (
            <View
              key={`palm-r-${i}`}
              style={{
                position: 'absolute',
                top: py(520 - i * 34),
                right: px(30 + i * 6),
                width: px(220),
                height: py(26),
                borderRadius: 999,
                backgroundColor: alpha(props.palette.primary, '77'),
                transform: [{ rotate: `${-30 + i * 5}deg` }],
              }}
            />
          ))}
          <OvalPhotoFrame uri={props.coverUri} top={py(200)} left={px(290)} width={px(500)} height={py(640)} ringColor={props.palette.accent} />
          <EyebrowText value="❦ PALME · BÉNÉDICTION ❦" color={props.palette.primary} top={py(100)} size={19} tracking={px(9)} />
          <Text style={{ position: 'absolute', top: py(890), left: px(80), right: px(80), textAlign: 'center', color: titleColor, fontFamily: SERIF, fontSize: ts(66), lineHeight: ts(76) }}>
            {props.title}
          </Text>
          <Text style={{ position: 'absolute', top: py(1060), left: 0, right: 0, textAlign: 'center', color: props.palette.text, fontFamily: SERIF, fontSize: ms(26) }}>
            {props.subtitle}
          </Text>
          <EyebrowText value={eyebrow} color={props.palette.primary} bottom={py(130)} size={18} tracking={px(6)} />
          <FooterBlock palette={props.palette} locationAddress={props.locationAddress} organizer={props.organizer} bottom={py(40)} />
        </KitRoot>
      );

    case 'polaroid-pastel-tilt':
      return (
        <KitRoot width={width} height={height} palette={props.palette} tune={tune} sx={sx} sy={sy}>
          <View style={{ position: 'absolute', top: py(-100), left: px(-150), width: px(500), height: py(500), borderRadius: 999, backgroundColor: alpha(props.palette.primary, '66') }} />
          <View style={{ position: 'absolute', top: py(200), right: px(-150), width: px(450), height: py(450), borderRadius: 999, backgroundColor: alpha(props.palette.accent, '88') }} />
          <View style={{ position: 'absolute', bottom: py(-100), left: px(200), width: px(500), height: py(500), borderRadius: 999, backgroundColor: alpha(props.palette.accent, '66') }} />
          <View
            style={{
              position: 'absolute',
              top: py(230),
              left: px(240),
              width: px(600),
              height: py(760),
              backgroundColor: props.palette.surface,
              paddingHorizontal: px(30),
              paddingTop: py(30),
              paddingBottom: py(100),
              transform: [{ rotate: '-3deg' }],
            }}
          >
            <View style={{ flex: 1, overflow: 'hidden' }}>
              <CoverImage uri={props.coverUri} />
            </View>
            <Text style={{ position: 'absolute', bottom: py(30), left: 0, right: 0, textAlign: 'center', color: props.palette.primary, fontFamily: SERIF, fontSize: ms(26) }}>
              ~ {props.dateLabel} ~
            </Text>
          </View>
          <Text style={{ position: 'absolute', top: py(1040), left: px(80), right: px(80), textAlign: 'center', color: titleColor, fontFamily: SERIF, fontSize: ts(58) }}>
            {props.title}
          </Text>
          <Text style={{ position: 'absolute', top: py(1140), left: 0, right: 0, textAlign: 'center', color: props.palette.text, fontFamily: SERIF, fontSize: ms(24) }}>
            {props.subtitle}
          </Text>
          <EyebrowText value={eyebrow} color={props.palette.primary} top={py(1230)} size={17} tracking={px(6)} />
          <FooterBlock palette={props.palette} locationAddress={props.locationAddress} organizer={props.organizer} bottom={py(34)} />
        </KitRoot>
      );

    case 'kente-rect-frame':
      return (
        <KitRoot width={width} height={height} palette={props.palette} tune={tune} sx={sx} sy={sy}>
          <KenteHorizontalBands top={0} height={py(90)} primary={props.palette.primary} accent={props.palette.accent} dividerColor={props.palette.surface} />
          <KenteHorizontalBands bottom={0} height={py(90)} primary={props.palette.accent} accent={props.palette.primary} dividerColor={props.palette.surface} />
          <View
            style={{
              position: 'absolute',
              top: py(150),
              left: px(80),
              right: px(80),
              height: py(800),
              borderWidth: 6 * sx,
              borderColor: props.palette.primary,
              overflow: 'hidden',
            }}
          >
            <CoverImage uri={props.coverUri} />
          </View>
          <EyebrowText value="◆ GRÂCE KENTE ◆" color={props.palette.primary} top={py(990)} size={16} tracking={px(10)} />
          <Text style={{ position: 'absolute', top: py(1060), left: px(100), right: px(100), textAlign: 'center', color: titleColor, fontFamily: SERIF, fontSize: ts(52), lineHeight: ts(62) }}>
            {props.title}
          </Text>
          <Text style={{ position: 'absolute', top: py(1182), left: 0, right: 0, textAlign: 'center', color: props.palette.text, fontFamily: SERIF, fontSize: ms(22) }}>
            {props.subtitle}
          </Text>
          <Text
            style={{
              position: 'absolute',
              top: py(1240),
              left: 0,
              right: 0,
              textAlign: 'center',
              color: props.palette.primary,
              fontFamily: SANS_MEDIUM,
              fontSize: ms(15),
              letterSpacing: px(4),
            }}
          >
            {eyebrow} · {props.organizer.toUpperCase()}
          </Text>
          <Text style={{ position: 'absolute', top: py(1280), left: 0, right: 0, textAlign: 'center', color: props.palette.text, fontFamily: SANS, fontSize: ms(14) }}>
            {props.locationAddress}
          </Text>
        </KitRoot>
      );

    case 'stone-chapel-centered':
      return (
        <KitRoot width={width} height={height} palette={props.palette} tune={tune} sx={sx} sy={sy}>
          {Array.from({ length: 140 }).map((_, i) => (
            <View
              key={`stone-${i}`}
              style={{
                position: 'absolute',
                top: py((i * 47) % 1900),
                left: px((i * 73) % 1060),
                width: px(4 + (i % 11)),
                height: py(4 + (i % 11)),
                borderRadius: 999,
                backgroundColor: alpha(props.palette.primary, '44'),
              }}
            />
          ))}
          <EyebrowText value="✠ CHAPELLE DE PIERRE ✠" color={props.palette.primary} top={py(100)} size={19} tracking={px(9)} />
          <View
            style={{
              position: 'absolute',
              top: py(260),
              left: px(190),
              width: px(700),
              height: py(900),
              borderRadius: px(28),
              overflow: 'hidden',
              borderWidth: 3,
              borderColor: props.palette.accent,
            }}
          >
            <CoverImage uri={props.coverUri} />
          </View>
          <Text style={{ position: 'absolute', top: py(1240), left: px(60), right: px(60), textAlign: 'center', color: titleColor, fontFamily: SERIF, fontSize: ts(78), lineHeight: ts(84) }}>
            {props.title}
          </Text>
          <Text style={{ position: 'absolute', top: py(1400), left: 0, right: 0, textAlign: 'center', color: props.palette.text, fontFamily: SERIF, fontSize: ms(30) }}>
            {props.subtitle}
          </Text>
          <View style={{ position: 'absolute', top: py(1530), left: px(240), right: px(240), height: 1, backgroundColor: props.palette.primary, opacity: 0.4 }} />
          <EyebrowText value={eyebrow} color={props.palette.accent} top={py(1570)} size={19} tracking={px(6)} />
          <FooterBlock palette={props.palette} locationAddress={props.locationAddress} organizer={props.organizer} bottom={py(110)} />
        </KitRoot>
      );

    case 'stained-glass-arch':
      return (
        <KitRoot width={width} height={height} palette={props.palette} tune={tune} sx={sx} sy={sy}>
          {Array.from({ length: 80 }).map((_, i) => {
            const tone = [props.palette.primary, props.palette.accent, props.palette.surface][i % 3];
            return (
              <View
                key={`glass-${i}`}
                style={{
                  position: 'absolute',
                  top: py(Math.floor(i / 10) * 240 + 4),
                  left: px((i % 10) * 108 + 4),
                  width: px(100),
                  height: py(232),
                  backgroundColor: alpha(tone, '77'),
                }}
              />
            );
          })}
          <LinearGradient
            colors={[alpha(props.palette.surface, 'CC'), alpha(props.palette.surface, '77'), alpha(props.palette.surface, 'CC')]}
            style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
          />
          <ArchPhotoFrame
            uri={props.coverUri}
            top={py(200)}
            left={px(180)}
            width={px(720)}
            height={py(1100)}
            ringColor={props.palette.accent}
            style={{ borderTopLeftRadius: px(360), borderTopRightRadius: px(360) }}
          />
          <EyebrowText value="☩ VITRAIL SACRÉ ☩" color={props.palette.accent} top={py(110)} size={22} tracking={px(10)} />
          <Text style={{ position: 'absolute', top: py(1360), left: px(80), right: px(80), textAlign: 'center', color: props.palette.text, fontFamily: SERIF, fontSize: ts(78), lineHeight: ts(86) }}>
            {props.title}
          </Text>
          <Text style={{ position: 'absolute', top: py(1520), left: 0, right: 0, textAlign: 'center', color: props.palette.text, fontFamily: SERIF, fontSize: ms(30) }}>
            {props.subtitle}
          </Text>
          <View style={{ position: 'absolute', top: py(1640), left: px(240), right: px(240), height: 1, backgroundColor: props.palette.accent }} />
          <EyebrowText value={eyebrow} color={props.palette.accent} top={py(1680)} size={20} tracking={px(6)} />
          <FooterBlock palette={props.palette} locationAddress={props.locationAddress} organizer={props.organizer} bottom={py(60)} />
        </KitRoot>
      );

    case 'medallion-parents-serif':
      return (
        <KitRoot width={width} height={height} palette={props.palette} tune={tune} sx={sx} sy={sy}>
          <DoubleFrame palette={props.palette} outerInset={px(60)} innerInset={px(80)} />
          <EyebrowText value="❦ CERCLE FAMILIAL ❦" color={props.palette.primary} top={py(130)} size={17} tracking={px(10)} />
          <OvalPhotoFrame uri={props.coverUri} top={py(210)} left={px(290)} width={px(500)} height={py(500)} ringColor={props.palette.primary} />
          <Text style={{ position: 'absolute', top: py(770), left: px(100), right: px(100), textAlign: 'center', color: titleColor, fontFamily: SERIF, fontSize: ts(62), lineHeight: ts(70) }}>
            {props.title}
          </Text>
          <Text style={{ position: 'absolute', top: py(920), left: 0, right: 0, textAlign: 'center', color: props.palette.text, fontFamily: SERIF, fontSize: ms(28) }}>
            {props.subtitle}
          </Text>
          <View style={{ position: 'absolute', top: py(1010), left: px(240), right: px(240), flexDirection: 'row', alignItems: 'center' }}>
            <View style={{ flex: 1, height: 1, backgroundColor: props.palette.primary, opacity: 0.4 }} />
            <Text style={{ color: props.palette.primary, fontFamily: SERIF, fontSize: ms(24), marginHorizontal: px(20) }}>✦</Text>
            <View style={{ flex: 1, height: 1, backgroundColor: props.palette.primary, opacity: 0.4 }} />
          </View>
          <Text style={{ position: 'absolute', top: py(1060), left: 0, right: 0, textAlign: 'center', color: props.palette.primary, fontFamily: SANS_MEDIUM, fontSize: ms(15), letterSpacing: px(5) }}>
            OFFERT PAR
          </Text>
          <Text style={{ position: 'absolute', top: py(1100), left: 0, right: 0, textAlign: 'center', color: titleColor, fontFamily: SERIF, fontSize: ms(40) }}>
            {props.organizer}
          </Text>
          <EyebrowText value={eyebrow} color={props.palette.primary} bottom={py(160)} size={18} tracking={px(6)} />
          <Text style={{ position: 'absolute', bottom: py(110), left: 0, right: 0, textAlign: 'center', color: props.palette.text, fontFamily: SANS, fontSize: ms(18) }}>
            {props.locationAddress}
          </Text>
        </KitRoot>
      );

    case 'parchment-split-40-60':
      return (
        <KitRoot width={width} height={height} palette={props.palette} tune={tune} sx={sx} sy={sy}>
          <View style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: px(432), backgroundColor: props.palette.surface, paddingHorizontal: px(50), paddingTop: py(100) }}>
            <LinearGradient
              colors={['transparent', alpha(props.palette.primary, '22')]}
              style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
            />
            <Text style={{ color: props.palette.primary, fontFamily: SANS_MEDIUM, fontSize: ms(14), letterSpacing: px(8) }}>PARCHEMIN</Text>
            <View style={{ marginTop: py(30), width: px(50), height: 2, backgroundColor: props.palette.accent }} />
            <Text style={{ marginTop: py(44), color: props.palette.text, opacity: 0.9, fontFamily: SERIF, fontSize: ms(18), lineHeight: ms(28) }}>
              " Au commencement, il y eut un souffle, et ce souffle devint enfant. "
            </Text>
            <Text style={{ marginTop: py(60), color: titleColor, fontFamily: SERIF, fontSize: ts(60), lineHeight: ts(66) }}>{props.title}</Text>
            <Text style={{ marginTop: py(40), color: props.palette.text, fontFamily: SERIF, fontSize: ms(22) }}>{props.subtitle}</Text>
            <View style={{ position: 'absolute', left: px(50), right: px(50), bottom: py(100) }}>
              <View style={{ height: 1, backgroundColor: props.palette.primary, opacity: 0.3 }} />
              <Text style={{ marginTop: py(22), color: props.palette.primary, fontFamily: SANS_MEDIUM, fontSize: ms(14), letterSpacing: px(4) }}>{eyebrow}</Text>
              <Text style={{ marginTop: py(10), color: props.palette.text, opacity: 0.9, fontFamily: SANS, fontSize: ms(14) }}>{props.locationAddress}</Text>
              <Text style={{ marginTop: py(24), color: props.palette.text, opacity: 0.7, fontFamily: SANS_MEDIUM, fontSize: ms(12), letterSpacing: px(6) }}>
                {props.organizer.toUpperCase()}
              </Text>
            </View>
          </View>
          <View style={{ position: 'absolute', left: px(432), right: 0, top: 0, bottom: 0 }}>
            <CoverImage uri={props.coverUri} />
            <View style={{ position: 'absolute', top: py(60), right: px(60), paddingHorizontal: px(18), paddingVertical: py(10), backgroundColor: props.palette.surface }}>
              <Text style={{ color: props.palette.primary, fontFamily: SANS_MEDIUM, fontSize: ms(12), letterSpacing: px(5) }}>N° 01</Text>
            </View>
          </View>
        </KitRoot>
      );

    case 'story-soft-bottom':
      return (
        <KitRoot width={width} height={height} palette={props.palette} tune={tune} sx={sx} sy={sy}>
          <CoverImage
            uri={props.coverUri}
            style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
          />
          <LinearGradient
            colors={['rgba(0,0,0,0.4)', 'transparent', alpha(props.palette.surface, 'CC'), props.palette.surface]}
            style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
          />
          <EyebrowText value="STORY · COMMUNAUTÉ" color={props.palette.text} top={py(90)} size={14} tracking={px(9)} />
          <Text style={{ position: 'absolute', top: py(140), left: 0, right: 0, textAlign: 'center', color: props.palette.text, fontFamily: SERIF, fontSize: ms(28) }}>
            {props.subtitle}
          </Text>
          <View style={{ position: 'absolute', bottom: py(130), left: px(60), right: px(60), alignItems: 'center' }}>
            <View style={{ width: px(80), height: 1, backgroundColor: props.palette.primary, marginBottom: py(30) }} />
            <Text style={{ color: props.palette.text, textAlign: 'center', fontFamily: SERIF, fontSize: ts(78), lineHeight: ts(84) }}>{props.title}</Text>
            <Text style={{ marginTop: py(32), color: props.palette.primary, fontFamily: SANS_MEDIUM, fontSize: ms(19), letterSpacing: px(6) }}>{eyebrow}</Text>
            <Text style={{ marginTop: py(12), color: props.palette.text, opacity: 0.9, fontFamily: SANS, fontSize: ms(16) }}>{props.locationAddress}</Text>
            <Text style={{ marginTop: py(22), color: props.palette.text, opacity: 0.85, fontFamily: SANS_MEDIUM, fontSize: ms(13), letterSpacing: px(7) }}>
              {props.organizer.toUpperCase()}
            </Text>
          </View>
        </KitRoot>
      );

    case 'family-pass-medallion':
      return (
        <KitRoot width={width} height={height} palette={props.palette} tune={tune} sx={sx} sy={sy}>
          <View
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: py(50),
              backgroundColor: props.palette.primary,
              paddingHorizontal: px(40),
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <Text style={{ color: onPrimary, fontFamily: SANS_MEDIUM, fontSize: ms(13), letterSpacing: px(5) }}>PASS FAMILLE - BAPTÊME</Text>
            <Text style={{ color: onPrimary, fontFamily: SANS_MEDIUM, fontSize: ms(13), letterSpacing: px(2) }}>
              {props.dateLabel} · {props.location.toUpperCase()}
            </Text>
          </View>
          <View style={{ position: 'absolute', left: 0, top: py(50), bottom: 0, width: px(380), backgroundColor: props.palette.accent, alignItems: 'center', justifyContent: 'center' }}>
            <OvalPhotoFrame uri={props.coverUri} top={py(170)} left={px(60)} width={px(260)} height={py(260)} ringColor={props.palette.surface} />
          </View>
          <View style={{ position: 'absolute', left: px(380), right: 0, top: py(50), bottom: 0, paddingHorizontal: px(50), paddingTop: py(30), paddingBottom: py(34) }}>
            <View style={{ position: 'absolute', top: py(20), bottom: py(20), left: 0, width: 2, borderLeftWidth: 2, borderStyle: 'dashed', borderColor: props.palette.primary }} />
            <Text style={{ color: titleColor, fontFamily: SERIF, fontSize: ts(44), lineHeight: ts(50) }}>{props.title}</Text>
            <Text style={{ marginTop: py(14), color: props.palette.text, fontFamily: SERIF, fontSize: ms(22) }}>{props.subtitle}</Text>
            <View style={{ marginTop: py(28) }}>
              <Text style={{ color: props.palette.primary, fontFamily: SANS_MEDIUM, fontSize: ms(10), letterSpacing: px(4) }}>LIEU</Text>
              <Text style={{ marginTop: py(4), color: props.palette.text, fontFamily: SANS, fontSize: ms(17) }}>{props.locationAddress}</Text>
            </View>
            <Text style={{ position: 'absolute', bottom: py(30), right: px(50), color: props.palette.primary, fontFamily: SANS_MEDIUM, fontSize: ms(12), letterSpacing: px(6) }}>
              {props.organizer.toUpperCase()}
            </Text>
          </View>
        </KitRoot>
      );

    default: {
      const annivCeremonie = renderAnnivCeremonieLayout(resolvedId, props, width, height, tune, eyebrow);
      if (annivCeremonie) return annivCeremonie;
      const cultureSport = renderCultureSportLayout(resolvedId, props, width, height, tune, eyebrow);
      if (cultureSport) return cultureSport;
      const festivalSpectacle = renderFestivalSpectacleLayout(resolvedId, props, width, height, tune, eyebrow);
      if (festivalSpectacle) return festivalSpectacle;
      const confSem = renderConferenceSeminaireLayout(templateId, props, width, height, tune, eyebrow);
      if (confSem) return confSem;
      return null;
    }
  }
}
