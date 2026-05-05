import { Ionicons } from '@expo/vector-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';

import AddCollectionScreen from './screens/AddCollectionScreen';
import CardListScreen from './screens/CardListScreen';
import CollectionsScreen from './screens/CollectionsScreen';
import DashboardScreen from './screens/DashboardScreen';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

function CollectionsStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="Collections" component={CollectionsScreen} />
      <Stack.Screen name="AddCollection" component={AddCollectionScreen} options={{ title: 'Add Collection' }} />
    </Stack.Navigator>
  );
}

export default function App() {
  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          tabBarIcon: ({ color, size }) => {
            let iconName;
            if (route.name === 'Dashboard') iconName = 'stats-chart';
            else if (route.name === 'My Collections') iconName = 'albums';
            else if (route.name === 'My Cards') iconName = 'card';
            return <Ionicons name={iconName} size={size} color={color} />;
          },
          tabBarActiveTintColor: '#e63946',
          tabBarInactiveTintColor: 'gray',
        })}
      >
        <Tab.Screen name="Dashboard" component={DashboardScreen} />
        <Tab.Screen name="My Collections" component={CollectionsStack} />
        <Tab.Screen name="My Cards" component={CardListScreen} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}