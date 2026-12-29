import { Image } from 'expo-image'

export default function Wordmark({ height = 40, color }: { height?: number, color?: string }) {
    return (
        <Image
            source={require('@/assets/brand/wordmark/wordmark.png')}
            style={{ height, aspectRatio: 565 / 184 }}
            contentFit='contain'
            tintColor={color}
            accessibilityLabel='voxora-ai'
        />
    )
}