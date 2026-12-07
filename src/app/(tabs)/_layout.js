import { NativeTabs } from 'expo-router/native-tabs';
import { kleur } from '../../ios/app';

const { Trigger } = NativeTabs;

// De tabbalk van iOS zelf: Liquid Glass op iOS 26 en nieuwer.
export default function Tabs() {
  return (
    <NativeTabs tintColor={kleur.tint} minimizeBehavior="onScrollDown">
      <Trigger name="(zondagen)">
        <Trigger.Label>Zondagen</Trigger.Label>
        <Trigger.Icon sf={{ default: 'book', selected: 'book.fill' }} />
      </Trigger>
      <Trigger name="leren">
        <Trigger.Label>Leren</Trigger.Label>
        <Trigger.Icon sf={{ default: 'graduationcap', selected: 'graduationcap.fill' }} />
      </Trigger>
      <Trigger name="bewaard">
        <Trigger.Label>Bewaard</Trigger.Label>
        <Trigger.Icon sf={{ default: 'bookmark', selected: 'bookmark.fill' }} />
      </Trigger>
      <Trigger name="zoeken" role="search">
        <Trigger.Label>Zoeken</Trigger.Label>
      </Trigger>
    </NativeTabs>
  );
}
