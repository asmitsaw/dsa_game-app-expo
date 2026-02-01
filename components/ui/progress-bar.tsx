import { BorderRadius, Colors } from '@/constants/theme';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect } from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import Animated, {
    useAnimatedStyle,
    useSharedValue,
    withSpring
} from 'react-native-reanimated';

interface ProgressBarProps {
    progress: number; // 0-100
    height?: number;
    style?: ViewStyle;
    colors?: string[];
    animated?: boolean;
}

export function ProgressBar({
    progress,
    height = 12,
    style,
    colors = Colors.gradientPurple,
    animated = true,
}: ProgressBarProps) {
    const progressValue = useSharedValue(0);

    useEffect(() => {
        if (animated) {
            progressValue.value = withSpring(Math.min(Math.max(progress, 0), 100), {
                damping: 15,
                stiffness: 100,
            });
        } else {
            progressValue.value = Math.min(Math.max(progress, 0), 100);
        }
    }, [progress]);

    const animatedStyle = useAnimatedStyle(() => {
        return {
            width: `${progressValue.value}%`,
        };
    });

    return (
        <View style={[styles.container, { height }, style]}>
            <Animated.View style={[styles.progressContainer, animatedStyle]}>
                <LinearGradient
                    colors={colors}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.gradient}
                />
            </Animated.View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        width: '100%',
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        borderRadius: BorderRadius.full,
        overflow: 'hidden',
    },
    progressContainer: {
        height: '100%',
        borderRadius: BorderRadius.full,
        overflow: 'hidden',
    },
    gradient: {
        flex: 1,
    },
});
