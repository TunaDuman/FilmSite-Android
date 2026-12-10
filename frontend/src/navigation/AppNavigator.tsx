import React from 'react';
import { StyleSheet, View } from 'react-native';
import { CommonActions } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ActivityIndicator, BottomNavigation, Icon, Text, useTheme } from 'react-native-paper';
import { usePortalAuth } from '../context/AuthContext';
import LoginScreen from '../screens/LoginScreen';
import MoviesScreen from '../screens/MoviesScreen';
import MovieDetailScreen from '../screens/MovieDetailScreen';
import ActorsScreen from '../screens/ActorsScreen';
import SuggestScreen from '../screens/SuggestScreen';

export type MoviesStackParamList = {
  MoviesList: undefined;
  MovieDetail: { movieId: number };
};

const MoviesStack = createNativeStackNavigator<MoviesStackParamList>();
const Tab = createBottomTabNavigator();

function MoviesStackNavigator() {
  return (
    <MoviesStack.Navigator screenOptions={{ headerShown: false }}>
      <MoviesStack.Screen name="MoviesList" component={MoviesScreen} />
      <MoviesStack.Screen name="MovieDetail" component={MovieDetailScreen} />
    </MoviesStack.Navigator>
  );
}

export default function AppNavigator() {
  const theme = useTheme();
  const { portalUser, loading } = usePortalAuth();

  if (loading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: theme.colors.background }]}>
        <ActivityIndicator size="large" />
        <Text variant="bodyMedium" style={styles.loadingText}>
          Oturum kontrol ediliyor...
        </Text>
      </View>
    );
  }

  if (!portalUser) {
    return <LoginScreen />;
  }

  const canSeeMovies = portalUser.role === 'movie_only' || portalUser.role === 'both';
  const canSeeActors = portalUser.role === 'actor_only' || portalUser.role === 'both';

  return (
    <Tab.Navigator
      screenOptions={{ headerShown: false }}
      tabBar={({ navigation, state, descriptors, insets }) => (
        <BottomNavigation.Bar
          navigationState={state}
          safeAreaInsets={insets}
          onTabPress={({ route, preventDefault }) => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (event.defaultPrevented) {
              preventDefault();
            } else {
              navigation.dispatch({
                ...CommonActions.navigate(route.name, route.params),
                target: state.key,
              });
            }
          }}
          renderIcon={({ route, focused, color }) => {
            const { options } = descriptors[route.key];
            if (options.tabBarIcon) {
              return options.tabBarIcon({ focused, color, size: 24 });
            }
            return null;
          }}
          getLabelText={({ route }) => {
            const { options } = descriptors[route.key];
            return typeof options.tabBarLabel === 'string'
              ? options.tabBarLabel
              : options.title || route.name;
          }}
        />
      )}
    >
      {canSeeMovies && (
        <Tab.Screen
          name="MoviesTab"
          component={MoviesStackNavigator}
          options={{
            tabBarLabel: 'Filmler',
            tabBarIcon: ({ color, size }) => (
              <Icon source="movie-open" color={color} size={size} />
            ),
          }}
        />
      )}

      {canSeeActors && (
        <Tab.Screen
          name="ActorsTab"
          component={ActorsScreen}
          options={{
            tabBarLabel: 'Oyuncular',
            tabBarIcon: ({ color, size }) => (
              <Icon source="account-group" color={color} size={size} />
            ),
          }}
        />
      )}

      {canSeeMovies && (
        <Tab.Screen
          name="SuggestTab"
          component={SuggestScreen}
          options={{
            tabBarLabel: 'Öner & Notlar',
            tabBarIcon: ({ color, size }) => (
              <Icon source="send" color={color} size={size} />
            ),
          }}
        />
      )}
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
  },
});
