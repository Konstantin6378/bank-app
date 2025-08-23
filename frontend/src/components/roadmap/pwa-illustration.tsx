'use client'

import { motion } from 'framer-motion'
import { Smartphone, Monitor, Tablet, Download, Zap, Shield } from 'lucide-react'

const PWAIllustration = () => {
  return (
    <div className="relative w-full h-48 sm:h-64 flex items-center justify-center overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0 bg-gradient-to-r from-blue-50 to-purple-50 rounded-2xl" />
      
      {/* Floating Icons */}
      <motion.div
        animate={{ 
          y: [0, -10, 0],
          rotate: [0, 5, 0]
        }}
        transition={{ 
          duration: 3, 
          repeat: Infinity, 
          ease: "easeInOut" 
        }}
        className="absolute top-2 sm:top-4 left-4 sm:left-8 text-blue-400"
      >
        <Shield className="w-6 h-6 sm:w-8 sm:h-8" />
      </motion.div>
      
      <motion.div
        animate={{ 
          y: [0, 10, 0],
          rotate: [0, -5, 0]
        }}
        transition={{ 
          duration: 4, 
          repeat: Infinity, 
          ease: "easeInOut",
          delay: 1
        }}
        className="absolute top-4 sm:top-8 right-6 sm:right-12 text-purple-400"
      >
        <Zap className="w-5 h-5 sm:w-6 sm:h-6" />
      </motion.div>
      
      <motion.div
        animate={{ 
          y: [0, -8, 0],
          rotate: [0, 3, 0]
        }}
        transition={{ 
          duration: 3.5, 
          repeat: Infinity, 
          ease: "easeInOut",
          delay: 2
        }}
        className="absolute bottom-4 sm:bottom-8 left-8 sm:left-16 text-green-400"
      >
        <Download className="w-6 h-6 sm:w-7 sm:h-7" />
      </motion.div>

      {/* Main Devices */}
      <div className="flex items-center justify-center space-x-4 sm:space-x-8">
        {/* Desktop */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="relative"
        >
          <div className="w-16 h-12 sm:w-24 sm:h-16 bg-gray-800 rounded-lg shadow-lg relative">
            <div className="absolute inset-1 sm:inset-2 bg-blue-600 rounded"></div>
            <div className="absolute top-0.5 sm:top-1 left-1 sm:left-2 w-1.5 h-1.5 sm:w-2 sm:h-2 bg-white rounded-full"></div>
            <div className="absolute top-0.5 sm:top-1 left-3 sm:left-5 w-1.5 h-1.5 sm:w-2 sm:h-2 bg-white rounded-full"></div>
            <div className="absolute top-0.5 sm:top-1 left-5 sm:left-8 w-1.5 h-1.5 sm:w-2 sm:h-2 bg-white rounded-full"></div>
          </div>
          <div className="w-20 sm:w-32 h-1.5 sm:h-2 bg-gray-600 rounded-full mt-1 sm:mt-2"></div>
          <div className="text-center mt-1 sm:mt-2">
            <Monitor className="w-3 h-3 sm:w-4 sm:h-4 mx-auto text-gray-500" />
            <p className="text-xs text-gray-600 mt-1">Desktop</p>
          </div>
        </motion.div>

        {/* Download Arrow */}
        <motion.div
          animate={{ 
            y: [0, -5, 0],
            scale: [1, 1.1, 1]
          }}
          transition={{ 
            duration: 2, 
            repeat: Infinity, 
            ease: "easeInOut" 
          }}
          className="text-blue-500"
        >
          <Download className="w-6 h-6 sm:w-8 sm:h-8" />
        </motion.div>

        {/* Tablet */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="relative"
        >
          <div className="w-14 h-10 sm:w-20 sm:h-14 bg-gray-700 rounded-lg shadow-lg relative">
            <div className="absolute inset-1 sm:inset-2 bg-purple-600 rounded"></div>
            <div className="absolute top-0.5 sm:top-1 left-1 sm:left-2 w-1.5 h-1.5 sm:w-2 sm:h-2 bg-white rounded-full"></div>
          </div>
          <div className="text-center mt-1 sm:mt-2">
            <Tablet className="w-3 h-3 sm:w-4 sm:h-4 mx-auto text-gray-500" />
            <p className="text-xs text-gray-600 mt-1">Tablet</p>
          </div>
        </motion.div>

        {/* Download Arrow */}
        <motion.div
          animate={{ 
            y: [0, -5, 0],
            scale: [1, 1.1, 1]
          }}
          transition={{ 
            duration: 2, 
            repeat: Infinity, 
            ease: "easeInOut",
            delay: 0.5
          }}
          className="text-purple-500"
        >
          <Download className="w-6 h-6 sm:w-8 sm:h-8" />
        </motion.div>

        {/* Mobile */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6 }}
          className="relative"
        >
          <div className="w-10 h-16 sm:w-12 sm:h-20 bg-gray-600 rounded-lg shadow-lg relative">
            <div className="absolute inset-1 sm:inset-2 bg-green-600 rounded"></div>
            <div className="absolute top-0.5 sm:top-1 left-1/2 transform -translate-x-1/2 w-1.5 h-1.5 sm:w-2 sm:h-2 bg-white rounded-full"></div>
          </div>
          <div className="text-center mt-1 sm:mt-2">
            <Smartphone className="w-3 h-3 sm:w-4 sm:h-4 mx-auto text-gray-500" />
            <p className="text-xs text-gray-600 mt-1">Mobile</p>
          </div>
        </motion.div>
      </div>

      {/* Progress Indicators */}
      <div className="absolute bottom-2 sm:bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-1 sm:space-x-2">
        <motion.div
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ duration: 1.5, repeat: Infinity, delay: 0 }}
          className="w-2 h-2 sm:w-3 sm:h-3 bg-blue-500 rounded-full"
        />
        <motion.div
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ duration: 1.5, repeat: Infinity, delay: 0.3 }}
          className="w-2 h-2 sm:w-3 sm:h-3 bg-purple-500 rounded-full"
        />
        <motion.div
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ duration: 1.5, repeat: Infinity, delay: 0.6 }}
          className="w-2 h-2 sm:w-3 sm:h-3 bg-green-500 rounded-full"
        />
      </div>
    </div>
  )
}

export default PWAIllustration
