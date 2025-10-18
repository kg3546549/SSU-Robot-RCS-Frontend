import React, { useEffect, useCallback, useState } from 'react';
import { Box, Text, VStack, HStack, Kbd, useColorModeValue } from '@chakra-ui/react';

interface KeyboardControlProps {
  onMove: (data: { x: number; y: number }) => void;
  onRotate: (direction: 'left' | 'right', speed: number) => void;
  onStop: () => void;
  disabled?: boolean;
  rotateSpeed?: number;
}

const KeyboardControl: React.FC<KeyboardControlProps> = ({
  onMove,
  onRotate,
  onStop,
  disabled = false,
  rotateSpeed = 1.0,
}) => {
  const [activeKeys, setActiveKeys] = useState<Set<string>>(new Set());
  const keyBg = useColorModeValue('gray.100', 'gray.700');
  const activeKeyBg = useColorModeValue('blue.400', 'blue.600');

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (disabled) return;

    const key = e.key;

    // 이미 눌린 키는 무시 (키 반복 방지)
    if (activeKeys.has(key)) return;

    setActiveKeys(prev => new Set(prev).add(key));

    switch (key) {
      case 'ArrowUp':
        e.preventDefault();
        onMove({ x: 0, y: 1 }); // 전진
        break;
      case 'ArrowDown':
        e.preventDefault();
        onMove({ x: 0, y: -1 }); // 후진
        break;
      case 'ArrowLeft':
        e.preventDefault();
        onMove({ x: -1, y: 0 }); // 좌측 이동
        break;
      case 'ArrowRight':
        e.preventDefault();
        onMove({ x: 1, y: 0 }); // 우측 이동
        break;
      case ',':
      case '<':
        e.preventDefault();
        onRotate('left', rotateSpeed); // 좌회전
        break;
      case '.':
      case '>':
        e.preventDefault();
        onRotate('right', rotateSpeed); // 우회전
        break;
    }
  }, [disabled, activeKeys, onMove, onRotate, rotateSpeed]);

  const handleKeyUp = useCallback((e: KeyboardEvent) => {
    if (disabled) return;

    const key = e.key;

    setActiveKeys(prev => {
      const next = new Set(prev);
      next.delete(key);
      return next;
    });

    switch (key) {
      case 'ArrowUp':
      case 'ArrowDown':
      case 'ArrowLeft':
      case 'ArrowRight':
      case ',':
      case '<':
      case '.':
      case '>':
        e.preventDefault();
        onStop(); // 키를 떼면 정지
        break;
    }
  }, [disabled, onStop]);

  useEffect(() => {
    if (!disabled) {
      window.addEventListener('keydown', handleKeyDown);
      window.addEventListener('keyup', handleKeyUp);

      return () => {
        window.removeEventListener('keydown', handleKeyDown);
        window.removeEventListener('keyup', handleKeyUp);
      };
    }
  }, [disabled, handleKeyDown, handleKeyUp]);

  const isKeyActive = (key: string) => activeKeys.has(key);

  return (
    <VStack spacing={6} align="center" py={4}>
      <Text fontSize="sm" color="gray.600" textAlign="center">
        키보드 방향키와 &lt;, &gt; 키로 로봇을 조작하세요
      </Text>

      {/* 방향키 레이아웃 */}
      <VStack spacing={2}>
        <HStack spacing={2}>
          <Box w="60px" />
          <Kbd
            bg={isKeyActive('ArrowUp') ? activeKeyBg : keyBg}
            color={isKeyActive('ArrowUp') ? 'white' : 'inherit'}
            fontSize="lg"
            p={4}
            w="60px"
            h="60px"
            display="flex"
            alignItems="center"
            justifyContent="center"
            borderRadius="md"
            transition="all 0.2s"
          >
            ↑
          </Kbd>
          <Box w="60px" />
        </HStack>
        <HStack spacing={2}>
          <Kbd
            bg={isKeyActive('ArrowLeft') ? activeKeyBg : keyBg}
            color={isKeyActive('ArrowLeft') ? 'white' : 'inherit'}
            fontSize="lg"
            p={4}
            w="60px"
            h="60px"
            display="flex"
            alignItems="center"
            justifyContent="center"
            borderRadius="md"
            transition="all 0.2s"
          >
            ←
          </Kbd>
          <Kbd
            bg={isKeyActive('ArrowDown') ? activeKeyBg : keyBg}
            color={isKeyActive('ArrowDown') ? 'white' : 'inherit'}
            fontSize="lg"
            p={4}
            w="60px"
            h="60px"
            display="flex"
            alignItems="center"
            justifyContent="center"
            borderRadius="md"
            transition="all 0.2s"
          >
            ↓
          </Kbd>
          <Kbd
            bg={isKeyActive('ArrowRight') ? activeKeyBg : keyBg}
            color={isKeyActive('ArrowRight') ? 'white' : 'inherit'}
            fontSize="lg"
            p={4}
            w="60px"
            h="60px"
            display="flex"
            alignItems="center"
            justifyContent="center"
            borderRadius="md"
            transition="all 0.2s"
          >
            →
          </Kbd>
        </HStack>
      </VStack>

      {/* 회전 키 레이아웃 */}
      <VStack spacing={2} mt={4}>
        <Text fontSize="sm" color="gray.600">
          회전
        </Text>
        <HStack spacing={4}>
          <Kbd
            bg={isKeyActive(',') || isKeyActive('<') ? activeKeyBg : keyBg}
            color={isKeyActive(',') || isKeyActive('<') ? 'white' : 'inherit'}
            fontSize="lg"
            p={4}
            w="80px"
            h="60px"
            display="flex"
            alignItems="center"
            justifyContent="center"
            borderRadius="md"
            transition="all 0.2s"
          >
            &lt; ↺
          </Kbd>
          <Kbd
            bg={isKeyActive('.') || isKeyActive('>') ? activeKeyBg : keyBg}
            color={isKeyActive('.') || isKeyActive('>') ? 'white' : 'inherit'}
            fontSize="lg"
            p={4}
            w="80px"
            h="60px"
            display="flex"
            alignItems="center"
            justifyContent="center"
            borderRadius="md"
            transition="all 0.2s"
          >
            &gt; ↻
          </Kbd>
        </HStack>
      </VStack>

      <Box mt={4} p={3} bg="blue.50" borderRadius="md" fontSize="xs" color="gray.600">
        <VStack align="start" spacing={1}>
          <Text>• <Kbd size="sm">↑</Kbd> 전진 / <Kbd size="sm">↓</Kbd> 후진</Text>
          <Text>• <Kbd size="sm">←</Kbd> 좌측 이동 / <Kbd size="sm">→</Kbd> 우측 이동</Text>
          <Text>• <Kbd size="sm">&lt;</Kbd> (,) 좌회전 / <Kbd size="sm">&gt;</Kbd> (.) 우회전</Text>
        </VStack>
      </Box>
    </VStack>
  );
};

export default KeyboardControl;
