import React from 'react';
import {
  Box,
  VStack,
  HStack,
  Button,
  Text,
  Slider,
  SliderTrack,
  SliderFilledTrack,
  SliderThumb,
  Divider,
  Badge,
  SimpleGrid,
} from '@chakra-ui/react';

// 프리셋 정의
interface ArmPreset {
  name: string;
  joints: [number, number, number, number, number, number];
  description: string;
}

const ARM_PRESETS: ArmPreset[] = [
  {
    name: '90도 자세',
    joints: [90, 90, 90, 90, 90, 90],
    description: '모든 관절 90도',
  },
];

interface ControlPanelProps {
  joints: [number, number, number, number, number, number];
  speed: number;
  onJointChange: (jointIndex: number, angle: number) => void;
  onSpeedChange: (speed: number) => void;
  onReset: () => void;
  disabled?: boolean;
}

const ControlPanel: React.FC<ControlPanelProps> = ({
  joints,
  speed,
  onJointChange,
  onSpeedChange,
  onReset,
  disabled = false,
}) => {
  const adjustJoint = (index: number, delta: number) => {
    const current = joints[index];
    let newAngle = current + delta;

    // 각도 범위 제한
    if (index === 4) {
      // 5번 서보 (그리퍼 회전): 0-270
      newAngle = Math.max(0, Math.min(270, newAngle));
    } else {
      // 나머지: 0-180
      newAngle = Math.max(0, Math.min(180, newAngle));
    }

    onJointChange(index, newAngle);
  };

  const toggleGripper = () => {
    const currentGripper = joints[5];
    // 30도면 열기(180), 그 외는 닫기(30)
    const newAngle = currentGripper < 100 ? 180 : 30;
    onJointChange(5, newAngle);
  };

  const applyPreset = (preset: ArmPreset) => {
    // 모든 관절에 프리셋 각도 적용
    preset.joints.forEach((angle, index) => {
      onJointChange(index, angle);
    });
  };

  return (
    <VStack spacing={4} align="stretch" w="100%">
      {/* 1번 서보: 베이스 회전 */}
      <Box p={4} bg="blue.50" borderRadius="md" border="1px solid" borderColor="blue.200">
        <HStack justify="space-between" mb={2}>
          <Text fontWeight="bold" fontSize="sm" color="blue.800">
            ⚙️ 1번: 베이스 회전
          </Text>
          <Badge colorScheme="blue">{joints[0]}°</Badge>
        </HStack>
        <HStack spacing={2}>
          <Button
            onClick={() => adjustJoint(0, -10)}
            isDisabled={disabled || joints[0] <= 0}
            colorScheme="blue"
            size="sm"
            minW="40px"
          >
            ◀
          </Button>
          <Slider
            value={joints[0]}
            min={0}
            max={180}
            step={5}
            onChange={(val) => onJointChange(0, val)}
            isDisabled={disabled}
            flex={1}
          >
            <SliderTrack>
              <SliderFilledTrack bg="blue.400" />
            </SliderTrack>
            <SliderThumb boxSize={4} />
          </Slider>
          <Button
            onClick={() => adjustJoint(0, 10)}
            isDisabled={disabled || joints[0] >= 180}
            colorScheme="blue"
            size="sm"
            minW="40px"
          >
            ▶
          </Button>
        </HStack>
      </Box>

      {/* 2~5번 서보: 팔 관절 + 그리퍼 회전 (세로 슬라이더) */}
      <Box p={4} bg="cyan.50" borderRadius="md" border="1px solid" borderColor="cyan.200">
        <Text fontWeight="bold" fontSize="sm" color="cyan.800" mb={3}>
          🦾 팔 관절 (2~4번) + 그리퍼 회전 (5번)
        </Text>
        <HStack spacing={8} justify="center" height="300px" align="flex-end">
          {[1, 2, 3].map((idx) => (
            <VStack key={idx} height="100%" justify="flex-end" spacing={2}>
              <Badge colorScheme="cyan" fontSize="xs" mb={2}>
                {joints[idx]}°
              </Badge>
              <Slider
                value={joints[idx]}
                min={0}
                max={180}
                step={5}
                onChange={(val) => onJointChange(idx, val)}
                isDisabled={disabled}
                orientation="vertical"
                minH="220px"
              >
                <SliderTrack width="8px">
                  <SliderFilledTrack bg="cyan.400" />
                </SliderTrack>
                <SliderThumb boxSize={5} />
              </Slider>
              <Text fontSize="xs" color="gray.600" fontWeight="semibold">
                {idx + 1}번
              </Text>
            </VStack>
          ))}
          {/* 5번 서보: 그리퍼 회전 */}
          <VStack height="100%" justify="flex-end" spacing={2}>
            <Badge colorScheme="purple" fontSize="xs" mb={2}>
              {joints[4]}°
            </Badge>
            <Slider
              value={joints[4]}
              min={0}
              max={270}
              step={10}
              onChange={(val) => onJointChange(4, val)}
              isDisabled={disabled}
              orientation="vertical"
              minH="220px"
            >
              <SliderTrack width="8px">
                <SliderFilledTrack bg="purple.400" />
              </SliderTrack>
              <SliderThumb boxSize={5} />
            </Slider>
            <Text fontSize="xs" color="gray.600" fontWeight="semibold">
              5번
            </Text>
          </VStack>
        </HStack>
      </Box>

      {/* 6번 서보: 그리퍼 */}
      <Box p={4} bg="orange.50" borderRadius="md" border="1px solid" borderColor="orange.200">
        <HStack justify="space-between" mb={2}>
          <Text fontWeight="bold" fontSize="sm" color="orange.800">
            ✋ 6번: 그리퍼
          </Text>
          <Badge colorScheme="orange">{joints[5]}°</Badge>
        </HStack>
        <Button
          w="100%"
          colorScheme={joints[5] < 100 ? 'red' : 'green'}
          onClick={toggleGripper}
          isDisabled={disabled}
          size="md"
        >
          {joints[5] < 100 ? '🔓 열기' : '🔒 닫기'}
        </Button>
      </Box>

      <Divider />

      {/* 프리셋 */}
      <Box p={4} bg="green.50" borderRadius="md" border="1px solid" borderColor="green.200">
        <Text fontWeight="bold" fontSize="sm" color="green.800" mb={3}>
          📋 프리셋
        </Text>
        <SimpleGrid columns={1} spacing={2}>
          {ARM_PRESETS.map((preset, index) => (
            <Button
              key={index}
              onClick={() => applyPreset(preset)}
              isDisabled={disabled}
              colorScheme="green"
              size="md"
              w="100%"
            >
              <VStack spacing={0} align="center">
                <Text fontWeight="bold">{preset.name}</Text>
                <Text fontSize="xs" opacity={0.8}>
                  {preset.description}
                </Text>
              </VStack>
            </Button>
          ))}
        </SimpleGrid>
      </Box>

      <Divider />

      {/* 동작 속도 */}
      <Box>
        <HStack justify="space-between" mb={2}>
          <Text fontWeight="bold" fontSize="sm">
            ⏱️ 동작 속도
          </Text>
          <Badge>{speed}ms</Badge>
        </HStack>
        <Slider
          value={speed}
          min={500}
          max={3000}
          step={100}
          onChange={onSpeedChange}
          isDisabled={disabled}
        >
          <SliderTrack>
            <SliderFilledTrack bg="teal.400" />
          </SliderTrack>
          <SliderThumb boxSize={4} />
        </Slider>
        <HStack justify="space-between" mt={1}>
          <Text fontSize="xs" color="gray.500">빠름</Text>
          <Text fontSize="xs" color="gray.500">느림</Text>
        </HStack>
      </Box>

      {/* 버튼들 */}
      <Button
        onClick={onReset}
        isDisabled={disabled}
        variant="outline"
        w="100%"
        size="sm"
      >
        🔄 초기화
      </Button>
    </VStack>
  );
};

export default ControlPanel;
