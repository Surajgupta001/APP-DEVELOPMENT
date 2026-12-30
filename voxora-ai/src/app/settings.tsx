import { useClerk } from '@clerk/expo'
import { router } from 'expo-router';
import { View, Text, Pressable } from 'react-native'

export default function Settings() {

    const { signOut } = useClerk();

    return (
        <View className='items-center justify-center flex-1 gap-6 bg-background'>
            <Pressable onPress={() => signOut()}>
                <Text className='text-base font-bold text-danger'>Sign Out</Text>
            </Pressable>
            <Pressable onPress={() => router.back()}>
                <Text className='text-base font-bold text-accent'>Done</Text>
            </Pressable>
        </View>
    )
}