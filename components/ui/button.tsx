import { BorderRadius, Colors, Spacing, Typography } from '@/constants/theme';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import {
    ActivityIndicator,
    StyleSheet,
    Text,
    TextStyle,
    TouchableOpacity,
    ViewStyle,
} from 'react-native';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost';

interface ButtonProps {
    title: string;
    onPress: () => void;
    variant?: ButtonVariant;
    disabled?: boolean;
    loading?: boolean;
    style?: ViewStyle;
    textStyle?: TextStyle;
    icon?: React.ReactNode;
}

export function Button({
    title,
    onPress,
    variant = 'primary',
    disabled = false,
    loading = false,
    style,
    textStyle,
    icon,
}: ButtonProps) {
    const buttonStyle = [styles.button, style];
    const textStyles = [styles.text, textStyle];

    if (variant === 'primary') {
        return (
            <TouchableOpacity
                onPress={onPress}
                disabled={disabled || loading}
                activeOpacity={0.8}
                style={buttonStyle}
            >
                <LinearGradient
                    colors={disabled ? ['#4B5563', '#374151'] : Colors.gradientPurple}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.gradient}
                >
                    {loading ? (
                        <ActivityIndicator color={Colors.text} />
                    ) : (
                        <>
                            {icon}
                            <Text style={textStyles}>{title}</Text>
                        </>
                    )}
                </LinearGradient>
            </TouchableOpacity>
        );
    }

    if (variant === 'secondary') {
        return (
            <TouchableOpacity
                onPress={onPress}
                disabled={disabled || loading}
                activeOpacity={0.8}
                style={buttonStyle}
            >
                <LinearGradient
                    colors={disabled ? ['#4B5563', '#374151'] : Colors.gradientBlue}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.gradient}
                >
                    {loading ? (
                        <ActivityIndicator color={Colors.text} />
                    ) : (
                        <>
                            {icon}
                            <Text style={textStyles}>{title}</Text>
                        </>
                    )}
                </LinearGradient>
            </TouchableOpacity>
        );
    }

    if (variant === 'outline') {
        return (
            <TouchableOpacity
                onPress={onPress}
                disabled={disabled || loading}
                activeOpacity={0.8}
                style={[buttonStyle, styles.outlineButton]}
            >
                {loading ? (
                    <ActivityIndicator color={Colors.primary} />
                ) : (
                    <>
                        {icon}
                        <Text style={[textStyles, styles.outlineText]}>{title}</Text>
                    </>
                )}
            </TouchableOpacity>
        );
    }

    // Ghost variant
    return (
        <TouchableOpacity
            onPress={onPress}
            disabled={disabled || loading}
            activeOpacity={0.8}
            style={buttonStyle}
        >
            {loading ? (
                <ActivityIndicator color={Colors.textSecondary} />
            ) : (
                <>
                    {icon}
                    <Text style={[textStyles, styles.ghostText]}>{title}</Text>
                </>
            )}
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    button: {
        borderRadius: BorderRadius.base,
        overflow: 'hidden',
    },
    gradient: {
        paddingVertical: Spacing.base,
        paddingHorizontal: Spacing.xl,
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'row',
        gap: Spacing.sm,
        minHeight: 56,
    },
    text: {
        color: Colors.text,
        fontSize: Typography.sizes.lg,
        fontWeight: '600',
    },
    outlineButton: {
        borderWidth: 2,
        borderColor: Colors.primary,
        backgroundColor: 'transparent',
        paddingVertical: Spacing.base,
        paddingHorizontal: Spacing.xl,
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'row',
        gap: Spacing.sm,
        minHeight: 56,
    },
    outlineText: {
        color: Colors.primary,
    },
    ghostText: {
        color: Colors.textSecondary,
    },
});
