import { View, Text, Image, TextInput, TouchableOpacity, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import React, { useCallback, useEffect, useState } from 'react'
import { SafeAreaView } from 'react-native-safe-area-context';
import { MagnifyingGlassIcon, XMarkIcon } from 'react-native-heroicons/outline'
import { CalendarDaysIcon, MapPinIcon } from 'react-native-heroicons/solid'
import { debounce } from "lodash";
import { theme } from '../theme';
import { fetchLocations, fetchWeatherForecast } from '../api/weather';
import * as Progress from 'react-native-progress';
import { StatusBar } from 'expo-status-bar';
import { weatherImages } from '../constants';
import { getData, storeData } from '../utils/asyncStorage';

export default function HomeScreen() {
  const [showSearch, toggleSearch] = useState(true); // Set initial state to true
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [weather, setWeather] = useState({})

  const handleSearch = search => {
    if (search && search.length > 2)
      fetchLocations({ cityName: search }).then(data => {
        setLocations(data);
      })
  }

  const handleLocation = loc => {
    setLoading(true);
    toggleSearch(true);
    setLocations([]);
    fetchWeatherForecast({
      cityName: loc.name,
      days: '7'
    }).then(data => {
      setLoading(false);
      setWeather(data);
      storeData('city', loc.name);
    })
  }

  useEffect(() => {
    fetchMyWeatherData();
  }, []);

  const fetchMyWeatherData = async () => {
    let myCity = await getData('city');
    let cityName = 'Colombo';
    if (myCity) {
      cityName = myCity;
    }
    fetchWeatherForecast({
      cityName,
      days: '7'
    }).then(data => {
      setWeather(data);
      setLoading(false);
    })

  }

  const handleTextDebounce = useCallback(debounce(handleSearch, 1200), []);

  const { location, current } = weather;

  return (
    <ScrollView className="flex-1 relative">
      <StatusBar style="light" />
      <Image
        blurRadius={70}
        source={require('../assets/images/bg.png')}
        className="absolute w-full h-full" />
      {
        loading ? (
          <View className="flex-1 flex-row justify-center items-center">
            <Progress.CircleSnail thickness={10} size={140} color="#0bb3b2" />
          </View>
        ) : (
          <SafeAreaView className="flex flex-1">
            {/* search section */}
            <View style={{ height: '7%', marginTop: 5, paddingTop: 25, marginBottom: 5, paddingBottom: 15 }} className="mx-4 relative z-50">
              <View
                className="flex-row justify-end items-center l"
                style={{ backgroundColor: theme.bgWhite(0.2), borderRadius: 10 }}>
                {
                  showSearch ? (
                    <TextInput
                      onChangeText={handleTextDebounce}
                      placeholder="Search location"
                      placeholderTextColor={'lightgray'}
                      className="pl-6 h-10 pb-1 flex-1 text-base text-white"
                    />
                  ) : null
                }
                <TouchableOpacity
                  onPress={() => toggleSearch(!showSearch)}
                  style={{ backgroundColor: theme.bgWhite(0), borderRadius: 10 }}
                  className="rounded-full p-3 m-1"
                >
                  <MagnifyingGlassIcon size="18" color="white" />
                </TouchableOpacity>
              </View>

              {
                locations.length > 0 && showSearch ? (
                  <View className="absolute w-full bg-gray-100 top-16 rounded-3xl ">
                    {
                      locations.map((loc, index) => {
                        let showBorder = index + 1 != locations.length;
                        let borderClass = showBorder ? ' border-b-2 border-b-gray-400' : '';
                        return (
                          <TouchableOpacity
                            key={index}
                            onPress={() => handleLocation(loc)}
                            className={"flex-row items-center border-0 p-3 px-4 mb-1 " + borderClass}>
                            <Text className="text-black text-lg ml-2">{loc?.name}, {loc?.country}</Text>
                          </TouchableOpacity>
                        )
                      })
                    }
                  </View>
                ) : null
              }

            </View>

              {/* forecast section */}
              <View style={{ marginTop: 5, paddingTop: 20 }} className="mx-4 flex justify-around flex-1 mb-2">
                
                {/* weather icon */}
                <View style={{ marginTop: 5, paddingTop: 25 }} className="flex-row justify-center">
                  <Image 
                    // source={{uri: 'https:'+current?.condition?.icon}} 
                    source={weatherImages[current?.condition?.text || 'other']} 
                    className="w-55 h-55" />
                  
                </View>
                
                {/* degree celcius */}
                <View style={{ marginBottom: 5, paddingBottom: 15, marginTop: 5, paddingTop: 5 }} className="space-y-2">
                    <Text className="text-center font-bold text-white text-6xl ml-5">
                        {Math.floor(current?.temp_c)}&#176;
                    </Text>
                    <Text className="text-center text-white text-xl tracking-widest">
                        {current?.condition?.text}
                    </Text>
                </View>

                {/* location */}
                <Text className="text-white text-center text-5xl font-bold font">
                  {location?.name}{'\n'}
                  <Text className="text-lg font-semibold text-gray-300">
                    {location?.country}
                  </Text>
                </Text>

                {/* other stats */}
                <View style={{ marginTop: 5, paddingTop: 25 }}>
                <View style={{ borderRadius: 10, overflow: 'hidden', backgroundColor: 'rgba(200, 200, 200, 0.2)', borderColor: 'rgba(200, 200, 200, 0.5)', borderWidth: 0.5, margin: 10, padding: 10 }}>
                  <View className="flex-row justify-between">
                    <View className="flex-col items-center">
                      <Text className="text-white text-base">Wind speed</Text>
                      <Text className="text-white text-base">
                        {current?.wind_kph} km/h
                      </Text>
                    </View>
                    <View className="flex-col items-center">
                      <Text className="text-white text-base">humidity</Text>
                      <Text className="text-white text-base">
                        {current?.humidity}%
                      </Text>
                    </View>
                    <View className="flex-col items-center">
                      <Text className="text-white text-base">Time</Text>
                      <Text className="text-white text-base">
                        {current?.last_updated}
                        {/*weather?.forecast?.forecastday[0]?.astro?.sunrise*/}
                      </Text>
                    </View>
                  </View>
                </View>
                </View>

              </View>

              {/* forecast for next days */}
              <View style={{ marginBottom: 5, paddingBottom: 25, marginTop: 5, paddingTop: 5 }} className="mb-2 space-y-3">
                <View style={{ borderWidth: 0.15, borderColor: 'lightgrey', borderRadius: 9, overflow: 'hidden', marginHorizontal: 10, marginBottom: 10, paddingBottom: 5 }}>
                    <ScrollView   
                      horizontal
                      contentContainerStyle={{ paddingHorizontal: 15 }}
                      showsHorizontalScrollIndicator={false}
                    >
                      {
                        weather?.forecast?.forecastday?.map((item, index) => {
                          const date = new Date(item.date);
                          const options = { weekday: 'long' };
                          let dayName = date.toLocaleDateString('en-US', options);
                          dayName = dayName.split(',')[0];

                          return (
                            <View 
                              
                              className="flex justify-center items-center w-20 rounded-3xl py-2 space-y-1 mr-3" 
                              
                            >
                              <Text className="text-white text-sm">{dayName}</Text>
                              <Image 
                                // source={{ uri: 'https:' + item?.day?.condition?.icon }}
                                source={weatherImages[item?.day?.condition?.text || 'other']}
                                className="w-9 h-9" 
                              />                             
                              <Text className="text-white text-base font-semibold">
                                {Math.floor(item?.day?.avgtemp_c)}&#176;
                              </Text>
                            </View>
                          );
                        })
                      }
                    </ScrollView>
                  </View>

              </View>
              
            
            </SafeAreaView>
          )
        }
      
    </ScrollView>
  )
}